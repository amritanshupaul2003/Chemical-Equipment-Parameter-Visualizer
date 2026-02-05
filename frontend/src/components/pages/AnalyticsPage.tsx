'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area,
    Legend,
    Cell
} from 'recharts';
import {
    ZoomIn,
    ZoomOut,
    AlertTriangle
} from 'lucide-react';
import apiService from '@/services/api';

const ANALYTICS_DATA = {
    equipmentTypes: [
        { name: 'Reactors', value: 35, color: '#0ea5e9' },
        { name: 'Pumps', value: 28, color: '#f97316' },
        { name: 'Heat Exchangers', value: 15, color: '#a855f7' },
        { name: 'Columns', value: 12, color: '#22c55e' },
        { name: 'Compressors', value: 10, color: '#ef4444' },
    ],
    pressureTemp: [
        { date: 'Jan 1', pressure: 175, temp: 110 },
        { date: 'Jan 2', pressure: 180, temp: 145 },
        { date: 'Jan 3', pressure: 230, temp: 165 },
        { date: 'Jan 4', pressure: 225, temp: 130 },
        { date: 'Jan 5', pressure: 185, temp: 140 },
        { date: 'Jan 6', pressure: 225, temp: 150 },
        { date: 'Jan 7', pressure: 195, temp: 165 },
        { date: 'Jan 8', pressure: 215, temp: 150 },
        { date: 'Jan 9', pressure: 235, temp: 125 },
        { date: 'Jan 10', pressure: 240, temp: 155 },
        { date: 'Jan 11', pressure: 220, temp: 175 },
        { date: 'Jan 12', pressure: 260, temp: 165 },
        { date: 'Jan 13', pressure: 270, temp: 210 },
        { date: 'Jan 14', pressure: 250, temp: 210 },
        { date: 'Jan 15', pressure: 270, temp: 185 },
        { date: 'Jan 16', pressure: 310, temp: 150 },
        { date: 'Jan 17', pressure: 245, temp: 155 },
        { date: 'Jan 18', pressure: 320, temp: 200 },
        { date: 'Jan 19', pressure: 280, temp: 205 },
    ]
};

const StatCard = ({ title, value, unit, delay }: { title: string, value: string, unit?: string, delay: number }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"
    >
        <h3 className="text-gray-500 text-sm font-medium mb-2">{title}</h3>
        <div className="flex items-baseline space-x-2">
            <span className="text-4xl font-bold text-gray-900">{value}</span>
            {unit && <span className="text-gray-500 font-medium">{unit}</span>}
        </div>
    </motion.div>
);

interface AnalyticsPageProps {
    datasetId?: number;
}

const AnalyticsPage: React.FC<AnalyticsPageProps> = ({ datasetId }) => {
    const [dashboardData, setDashboardData] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        if (datasetId) {
            loadDashboardData(datasetId);
        } else {
            setDashboardData(null);
        }
    }, [datasetId]);

    const loadDashboardData = async (id: number) => {
        setLoading(true);
        try {
            const response = await apiService.getDashboardData(id);
            setDashboardData(response.data);
        } catch (error) {
            console.error('Failed to load dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (!datasetId) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center">
                <AlertTriangle className="h-12 w-12 text-yellow-500 mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No Dataset Selected</h3>
                <p className="text-gray-500 mt-2">Please select or upload a dataset from the Dashboard to view analytics.</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (!dashboardData) return null;

    // Transform data for charts
    // Use charts data directly from API response
    const equipmentTypesData = dashboardData.charts?.type_distribution
        ? dashboardData.charts.type_distribution.map((item: any, index: number) => ({
            name: item.type, // Map 'type' to 'name' for Recharts
            value: item.count,
            color: ['#0ea5e9', '#f97316', '#a855f7', '#22c55e', '#ef4444'][index % 5]
        }))
        : [];

    // Use time series data from API
    // Ensure we handle potential missing data gracefully
    const pressureTempData = dashboardData.charts?.time_series
        ? dashboardData.charts.time_series.map((item: any) => ({
            date: item.time, // 'Point X' or timestamp
            pressure: item.pressure,
            temp: item.temperature
        }))
        : [];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Analytics & Summary Statistics</h2>
                <div className="text-sm text-gray-500">
                    Dataset: <span className="font-semibold text-gray-900">{dashboardData.dataset_info.name}</span>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Equipment" value={dashboardData.summary.total_equipment} delay={0.1} />
                <StatCard title="Avg Pressure" value={dashboardData.summary.avg_pressure?.toFixed(1) || '0'} unit="bar" delay={0.2} />
                <StatCard title="Max Temperature" value={dashboardData.basic_statistics?.temperature?.max?.toFixed(1) || '0'} unit="°C" delay={0.3} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Equipment Types Chart */}
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-semibold text-gray-900">Equipment Types</h3>
                        <div className="flex space-x-2">
                            <select className="text-sm border-gray-200 rounded-md px-2 py-1 bg-gray-50">
                                <option>All Time</option>
                            </select>
                        </div>
                    </div>

                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                layout="vertical"
                                data={equipmentTypesData}
                                margin={{ top: 5, right: 30, left: 40, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                                <XAxis type="number" hide />
                                <YAxis
                                    dataKey="name"
                                    type="category"
                                    axisLine={false}
                                    tickLine={false}
                                    width={100}
                                    tick={{ fontSize: 12, fill: '#64748b' }}
                                />
                                <Tooltip
                                    cursor={{ fill: 'transparent' }}
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                                    {
                                        equipmentTypesData.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))
                                    }
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Pressure vs Temp Chart */}
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-semibold text-gray-900">Pressure vs Temperature Distribution</h3>
                        <div className="text-xs text-gray-400 font-normal ml-2">(Sample Data)</div>
                    </div>

                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={pressureTempData}>
                                <defs>
                                    <linearGradient id="colorPressure" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#f97316" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis
                                    dataKey="date"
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
                                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                />
                                <Legend iconType="circle" />
                                <Area
                                    type="monotone"
                                    dataKey="pressure"
                                    name="Pressure (psi)"
                                    stroke="#0ea5e9"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#colorPressure)"
                                />
                                <Area
                                    type="monotone"
                                    dataKey="temp"
                                    name="Temperature (°C)"
                                    stroke="#f97316"
                                    strokeWidth={2}
                                    fillOpacity={1}
                                    fill="url(#colorTemp)"
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default AnalyticsPage;
