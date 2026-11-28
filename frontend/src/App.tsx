import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import { ToastContainer } from './components/Toast';
import Dashboard from './pages/Dashboard';
import Subscriptions from './pages/Subscriptions';
import Upcoming from './pages/Upcoming';
import McpSetup from './pages/McpSetup';
import './index.css';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/upcoming" element={<Upcoming />} />
            <Route path="/mcp-setup" element={<McpSetup />} />
          </Routes>
        </div>
      </div>
      <ToastContainer />
    </BrowserRouter>
  );
}
