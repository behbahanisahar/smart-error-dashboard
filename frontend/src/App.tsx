import React, { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { SmartErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { ErrorLogs } from './pages/ErrorLogs';
import { ErrorLogDetail } from './pages/ErrorLogDetail';
import { Settings } from './pages/Settings';
import { SessionTracker } from '@shared/utils';

function App() {
  useEffect(() => {
    // Initialize session tracking
    SessionTracker.initialize();
  }, []);

  return (
    <SmartErrorBoundary>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/error-logs" element={<ErrorLogs />} />
          <Route path="/error-logs/:id" element={<ErrorLogDetail />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Layout>
    </SmartErrorBoundary>
  );
}

export default App;
