const MCP_URL = import.meta.env.VITE_MCP_URL || 'http://localhost:3001/mcp';

export default function McpSetup() {
  const isLocal = MCP_URL.includes('localhost');

  return (
    <>
      <div className="top-bar">
        <div>
          <div className="page-title">Claude / MCP Integration</div>
          <div className="page-subtitle">Connect Claude to RenewalRadar</div>
        </div>
      </div>

      <div className="page-content">
        {/* Architecture card */}
        <div className="card mb-4" style={{ background: 'linear-gradient(135deg, rgba(79,142,247,0.06), rgba(124,58,237,0.06))', borderColor: 'rgba(79,142,247,0.2)' }}>
          <div style={{ fontWeight: 700, marginBottom: 12, fontSize: '1rem' }}>🏗️ How it works</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            <span style={{ background: 'var(--bg-elevated)', padding: '6px 12px', borderRadius: 20, fontWeight: 600 }}>You (Claude)</span>
            <span>→ Natural language request →</span>
            <span style={{ background: 'var(--bg-elevated)', padding: '6px 12px', borderRadius: 20, fontWeight: 600 }}>Claude (your account)</span>
            <span>→ MCP tool call →</span>
            <span style={{ background: 'var(--accent-dim)', color: 'var(--accent)', padding: '6px 12px', borderRadius: 20, fontWeight: 600 }}>RenewalRadar MCP</span>
            <span>→ Save to database →</span>
            <span style={{ background: 'var(--bg-elevated)', padding: '6px 12px', borderRadius: 20, fontWeight: 600 }}>Live Dashboard</span>
          </div>
          <div style={{ marginTop: 12, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            ⚠️ <strong>No AI inside this app.</strong> Claude (your plan) does the thinking. RenewalRadar only receives structured tool calls and performs deterministic CRUD operations.
          </div>
        </div>

        {/* MCP URL */}
        <div className="card mb-4">
          <div className="section-title mb-4">🔌 MCP Endpoint URL</div>
          <div className="code-block">{MCP_URL}</div>
          {isLocal && (
            <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--warning-dim)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', color: 'var(--warning)' }}>
              ⚠️ Local URL — only accessible on this machine. Deploy to Render.com to get a public HTTPS URL for evaluators.
            </div>
          )}
        </div>

        {/* Step-by-step */}
        <div className="card mb-4">
          <div className="section-title mb-4">📋 Connection Steps (Claude.ai)</div>

          <div className="help-step">
            <div className="step-number">1</div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Open Claude.ai → Settings → Integrations</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Go to claude.ai, sign in, click your profile picture → <strong>Settings</strong> → <strong>Integrations</strong> tab.
              </div>
            </div>
          </div>

          <div className="help-step">
            <div className="step-number">2</div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Add a new MCP integration</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Click <strong>Add Integration</strong> and enter:
              </div>
              <div className="code-block">{`Name: RenewalRadar\nURL:  ${MCP_URL}`}</div>
            </div>
          </div>

          <div className="help-step">
            <div className="step-number">3</div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Save and open a new conversation</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Save the integration. Start a new Claude conversation — you should see RenewalRadar in the tools list.
              </div>
            </div>
          </div>

          <div className="help-step">
            <div className="step-number">4</div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Try this example prompt</div>
              <div className="code-block">{`Add our Figma subscription. It costs ₹12,000 per year, renews on January 15, 2027. The cancellation deadline is December 15, 2026. Owner is Aniket. Auto-renewal is enabled. Remind me 30 days before.`}</div>
            </div>
          </div>

          <div className="help-step">
            <div className="step-number">5</div>
            <div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>Verify in the dashboard</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Come back here and refresh. The Figma subscription should appear in <strong>All Subscriptions</strong> and <strong>Upcoming Renewals</strong>.
              </div>
            </div>
          </div>
        </div>

        {/* Tools reference */}
        <div className="card mb-4">
          <div className="section-title mb-4">🛠️ Available MCP Tools</div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Description</th>
                  <th>Example prompt</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['create_subscription', 'Create a new subscription record', '"Add Slack at ₹3,000/month, renews March 1, 2027"'],
                  ['list_subscriptions', 'List subscriptions with optional filters', '"Show me all my active subscriptions"'],
                  ['get_subscription', 'Get one record by ID', '"Get subscription with ID abc-123"'],
                  ['update_subscription', 'Update fields of a subscription', '"Change the owner of Figma to Priya"'],
                  ['delete_subscription', 'Delete a record (requires confirm=true)', '"Delete the Zoom subscription"'],
                  ['get_upcoming_renewals', 'Renewals in a time window', '"What renews in the next 60 days?"'],
                  ['get_spend_summary', 'Spending breakdown by currency', '"What is our total monthly SaaS spend?"'],
                ].map(([tool, desc, example]) => (
                  <tr key={tool}>
                    <td><code style={{ color: 'var(--accent)', fontSize: '0.78rem' }}>{tool}</code></td>
                    <td style={{ fontSize: '0.82rem' }}>{desc}</td>
                    <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>{example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Troubleshooting */}
        <div className="card">
          <div className="section-title mb-4">🔧 Troubleshooting</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              ['Claude can\'t find the tools', 'Make sure you saved the integration and started a fresh conversation. Some Claude plans restrict MCP integrations.'],
              ['Connection refused', 'Ensure the RenewalRadar server is running and accessible. For local dev, run `npm run dev` in the server directory.'],
              ['Tool call fails with error', 'Check the server logs. Validation errors include the specific field that failed.'],
              ['Record not appearing in dashboard', 'Refresh the page. Check that the tool returned a success with an ID.'],
            ].map(([q, a]) => (
              <div key={q} style={{ padding: '12px 14px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)' }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: 4 }}>❓ {q}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
