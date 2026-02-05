'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Database, TrendingUp, Users } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, Legend
} from 'recharts';
import { DashboardData } from '@/types/api';
import apiService from '@/services/api';

interface DashboardPageProps {
  datasetId?: number;
  onBack?: () => void;
}

const DashboardPage: React.FC<DashboardPageProps> = ({ datasetId, onBack }) => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = React.useCallback(async () => {
    if (!datasetId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await apiService.getDashboardData(datasetId);
      setDashboardData(response.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard data error:', err);
    } finally {
      setLoading(false);
    }
  }, [datasetId]);

  React.useEffect(() => {
    if (datasetId) {
      loadDashboardData();
    }
  }, [datasetId, loadDashboardData]);

  const StatCard: React.FC<{ title: string; value: string | number; icon: React.ElementType; color: string }> = ({
    title, value, icon: Icon, color
  }) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`p-6 rounded-lg border bg-white shadow-sm ${color}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <Icon className="h-8 w-8 text-slate-400" />
      </div>
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-destructive">{error}</p>
        <button onClick={loadDashboardData} className="mt-4 text-primary hover:underline">
          Try Again
        </button>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Select a dataset to view the dashboard</p>
      </div>
    );
  }

  // Transform data for charts
  const equipmentTypesData = dashboardData.charts?.type_distribution
    ? dashboardData.charts.type_distribution.map((item: any, index: number) => ({
      name: item.type,
      value: item.count,
      color: ['#0ea5e9', '#f97316', '#a855f7', '#22c55e', '#ef4444'][index % 5]
    }))
    : [];

  const timeSeriesData = dashboardData.charts?.time_series
    ? dashboardData.charts.time_series.map((item: any) => ({
      name: item.time,
      pressure: item.pressure,
      temperature: item.temperature
    }))
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-slate-900">
          {dashboardData.dataset_info.name} Dashboard
        </h2>
        {onBack && (
          <button
            onClick={onBack}
            className="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
          >
            Switch Dataset
          </button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Equipment"
          value={dashboardData.summary.total_equipment}
          icon={Database}
          color="border-blue-200"
        />
        <StatCard
          title="Unique Types"
          value={dashboardData.summary.unique_types}
          icon={Users}
          color="border-green-200"
        />
        <StatCard
          title="Avg Flow Rate"
          value={dashboardData.summary.avg_flowrate.toFixed(2)}
          icon={TrendingUp}
          color="border-yellow-200"
        />
        <StatCard
          title="Max Pressure"
          value={dashboardData.basic_statistics.pressure.max.toFixed(2)}
          icon={BarChart3}
          color="border-red-200"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="p-6 border border-slate-200 rounded-lg bg-white shadow-sm"
        >
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Equipment Types Distribution</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={equipmentTypesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <Tooltip
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {equipmentTypesData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="p-6 border border-slate-200 rounded-lg bg-white shadow-sm"
        >
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Pressure Trends</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  hide
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="pressure"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="p-6 border border-slate-200 rounded-lg bg-white shadow-sm"
      >
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Basic Statistics</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-slate-500">Min Temperature</p>
            <p className="text-lg font-medium text-slate-900">
              {dashboardData.basic_statistics.temperature.min || 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Max Temperature</p>
            <p className="text-lg font-medium text-slate-900">
              {dashboardData.basic_statistics.temperature.max || 'N/A'}
            </p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Total Records</p>
            <p className="text-lg font-medium text-slate-900">{dashboardData.summary.total_equipment}</p>
          </div>
          <div>
            <p className="text-sm text-slate-500">Dataset ID</p>
            <p className="text-lg font-medium text-slate-900">{dashboardData.dataset_info.id}</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default DashboardPage;