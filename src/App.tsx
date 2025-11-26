import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { ConfigProvider, useConfig } from './contexts/ConfigContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { useTransactionMonitor } from './hooks/useTransactionMonitor';
import { useWalletSync } from './hooks/useWalletSync';
import { updateApiBaseURL } from './api/client';
import Layout from './components/Layout';
import NotificationContainer from './components/NotificationContainer';
import Dashboard from './pages/Dashboard';
import Send from './pages/Send';
import Receive from './pages/Receive';
import History from './pages/History';
import Settings from './pages/Settings';

// Component to sync API instance with config
function ApiConfigSync() {
  const { config } = useConfig();
  
  useEffect(() => {
    // Update API instance when config changes
    updateApiBaseURL(config.apiUrl);
  }, [config.apiUrl]);
  
  return null;
}

function AppContent() {
  useTransactionMonitor();
  useWalletSync();

  return (
    <>
      <ApiConfigSync />
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/send" element={<Send />} />
          <Route path="/receive" element={<Receive />} />
          <Route path="/history" element={<History />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
      <NotificationContainer />
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ConfigProvider>
        <Router>
          <NotificationProvider>
            <AppContent />
          </NotificationProvider>
        </Router>
      </ConfigProvider>
    </ThemeProvider>
  );
}

export default App;

