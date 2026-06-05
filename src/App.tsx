/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { SampleEntry } from './components/SampleEntry';
import { ReceiptManagement } from './components/ReceiptManagement';
import { AnalysisTasks } from './components/AnalysisTasks';
import { TemplateManagement } from './components/TemplateManagement';
import { DetectionItemManagement } from './components/DetectionItemManagement';
import { MobileTerminal } from './components/MobileTerminal';
import { Login } from './components/Login';
import { AnalysisAudit } from './components/AnalysisAudit';
import { SampleResultAnalysis } from './components/SampleResultAnalysis';

import { SystemManagement } from './components/SystemManagement';
import { DepartmentManagement } from './components/DepartmentManagement';
import { SenderManagement } from './components/SenderManagement';

export default function App() {
  const [activePage, setActivePage] = React.useState<string>('login');
  const [isLoggedIn, setIsLoggedIn] = React.useState<boolean>(false);

  // Simple authentication simulation
  const handleLogin = () => {
    setIsLoggedIn(true);
    setActivePage('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setActivePage('login');
  };

  // If not logged in, always show login page
  if (!isLoggedIn || activePage === 'login') {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'sample-entry':
        return <SampleEntry />;
      case 'receipt':
        return <ReceiptManagement />;
      case 'analysis-tasks':
        return <AnalysisTasks />;
      case 'analysis-audit':
        return <AnalysisAudit />;
      case 'sample-analysis':
        return <SampleResultAnalysis />;
      case 'templates':
        return <TemplateManagement />;
      case 'detection-items':
        return <DetectionItemManagement />;
      case 'senders':
        return <SenderManagement />;
      case 'departments':
        return <DepartmentManagement />;
      case 'mobile-terminal':
        return <MobileTerminal onExit={() => setActivePage('dashboard')} />;
      case 'settings':
        return <SystemManagement />;
      default:
        return <Dashboard />;
    }
  };

  if (activePage === 'mobile-terminal') {
    return <MobileTerminal onExit={() => setActivePage('dashboard')} />;
  }

  return (
    <Layout activePage={activePage} setActivePage={setActivePage}>
      {renderContent()}
    </Layout>
  );
}
