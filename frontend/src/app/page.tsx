'use client';

import React, { useState } from 'react';
import AuthPage from '@/components/pages/AuthPage';
import AnalyticsPage from '@/components/pages/AnalyticsPage';
import DashboardPage from '@/components/pages/DashboardPage';
import EquipmentListPage from '@/components/pages/EquipmentListPage';
import ReportsPage from '@/components/pages/ReportsPage';
import UploadPage from '@/components/pages/UploadPage';
import Sidebar from '@/components/layout/Sidebar';
import apiService from '@/services/api';

type PageType = 'dashboard' | 'equipment' | 'analytics' | 'reports' | 'settings' | 'login';

export default function Home() {
  const [currentPage, setCurrentPage] = useState<PageType>('dashboard');
  const [selectedDatasetId, setSelectedDatasetId] = useState<number | undefined>(undefined);

  React.useEffect(() => {
    if (apiService.isAuthenticated()) {
      setCurrentPage('dashboard');
    } else {
      setCurrentPage('login');
      // Clear dataset selection on logout/login screen
      setSelectedDatasetId(undefined);
    }
  }, []);

  const handleNavigate = (page: string) => {
    // If navigating to dashboard and we have a dataset, we stick to dashboard view.
    // Ideally, we might want a way to "Back to Datasets/Upload"
    if (page === 'dashboard' && !selectedDatasetId) {
      // Already handling emptiness in render
    }
    setCurrentPage(page as PageType);
  };

  const handleDatasetSelect = (id: number) => {
    setSelectedDatasetId(id);
    // Stay on dashboard, but now it will render the DashboardPage
  };

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'login':
        return <AuthPage />;
      case 'dashboard':
        if (selectedDatasetId) {
          return <DashboardPage datasetId={selectedDatasetId} onBack={() => setSelectedDatasetId(undefined)} />;
        }
        return <UploadPage onDatasetSelect={handleDatasetSelect} />;
      case 'equipment':
        return <EquipmentListPage datasetId={selectedDatasetId} />;
      case 'analytics':
        return <AnalyticsPage datasetId={selectedDatasetId} />;
      case 'reports':
        return <ReportsPage datasetId={selectedDatasetId} />;
      case 'settings':
        return (
          <div className="p-8">
            <h2 className="text-2xl font-bold mb-4">Settings</h2>
            <p className="text-muted-foreground">Settings page coming soon...</p>
          </div>
        );
      default:
        return <AuthPage />;
    }
  };

  if (currentPage === 'login') {
    return (
      <div className="min-h-screen bg-background">
        <AuthPage />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
      <main className="flex-1 overflow-y-auto p-8">
        {renderCurrentPage()}
      </main>
    </div>
  );
}