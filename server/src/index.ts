import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMcpServer } from './mcp/server';
import subscriptionRoutes from './routes/subscriptions';
import { prisma } from './services/subscriptions';

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors({
  origin: [FRONTEND_URL, 'https://claude.ai', /\.onrender\.com$/],
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'mcp-session-id'],
}));
app.use(express.json({ limit: '1mb' }));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'RenewalRadar API', timestamp: new Date().toISOString() });
});

// ── REST API ──────────────────────────────────────────────────────────────────
app.use('/api', subscriptionRoutes);

// ── MCP Streamable HTTP endpoint ──────────────────────────────────────────────
// Stateless mode: each request creates a fresh transport+server pair
// This is the recommended approach for serverless/cloud deployments
app.all('/mcp', async (req, res) => {
  try {
    const mcpServer = createMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless
    });

    // Clean up after request
    res.on('close', async () => {
      await transport.close();
      await mcpServer.close();
    });

    await mcpServer.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (err: unknown) {
    console.error('[MCP] Error handling request:', err);
    if (!res.headersSent) {
      res.status(500).json({
        jsonrpc: '2.0',
        error: { code: -32603, message: 'Internal server error' },
        id: null,
      });
    }
  }
});

// ── Start server ──────────────────────────────────────────────────────────────
async function main() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected');

    app.listen(PORT, () => {
      console.log(`🚀 RenewalRadar server running on port ${PORT}`);
      console.log(`   REST API:  http://localhost:${PORT}/api`);
      console.log(`   MCP:       http://localhost:${PORT}/mcp`);
      console.log(`   Health:    http://localhost:${PORT}/health`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
}

main();

// Graceful shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
