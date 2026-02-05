'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Calendar,
    FileText,
    Download,
    FileSpreadsheet
} from 'lucide-react';
import Button from '@/components/ui/Button';
import apiService from '@/services/api';

const REPORTS_DATA = [
    { id: 1, name: 'Q3 Reactor Analysis 2023', date: 'Oct 15, 2023', status: 'Ready' },
    { id: 2, name: 'September Batch Performance', date: 'Oct 1, 2023', status: 'Ready' },
    { id: 3, name: 'Reactor 4 Maintenance Log', date: 'Sep 28, 2023', status: 'Processing' },
    { id: 4, name: 'August Yield Report', date: 'Sep 5, 2023', status: 'Ready' },
];

interface ReportsPageProps {
    datasetId?: number;
}

const ReportsPage: React.FC<ReportsPageProps> = ({ datasetId }) => {
    const [generating, setGenerating] = useState(false);
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        setLoading(true);
        try {
            // Use getHistory or getDatasets as a proxy for report history
            const response = await apiService.getHistory(); // Or getDatasets if history is empty
            // If API history is structured differently, we map it
            setHistory(response.data || []);
        } catch (error) {
            console.error('Failed to load reports history:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleGenerateReport = async () => {
        if (!datasetId) return;
        setGenerating(true);
        try {
            const response = await apiService.generatePDF(datasetId);
            // Create blob link to download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `report_${datasetId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Failed to generate report:', error);
            alert('Failed to generate PDF report.');
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Report Management & Exports</h2>
                <Button className="bg-slate-700 hover:bg-slate-800">
                    Export All Data
                </Button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Generate New Report</h3>

                {!datasetId ? (
                    <div className="text-center py-4 text-gray-500">
                        Please select a dataset from the dashboard to generate a report.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Start Date</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    defaultValue="2024-01-01"
                                    className="w-full pl-4 pr-10 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">End Date</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    defaultValue="2024-03-31"
                                    className="w-full pl-4 pr-10 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <Calendar className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700">Equipment Type</label>
                            <select className="w-full px-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                                <option>All Equipment</option>
                                <option>Reactors</option>
                                <option>Pumps</option>
                            </select>
                        </div>

                        <Button
                            className="w-full bg-slate-500 hover:bg-slate-600"
                            onClick={handleGenerateReport}
                            disabled={generating}
                        >
                            {generating ? 'Generating...' : 'Generate PDF'}
                        </Button>
                    </div>
                )}
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">Generated Reports History</h3>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-600 font-medium">
                            <tr>
                                <th className="px-4 py-3 rounded-l-md">Report ID</th>
                                <th className="px-4 py-3">Date Generated</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 rounded-r-md text-right">Download</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {history.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-4 py-4 text-center text-gray-500">No report history found.</td>
                                </tr>
                            ) : (
                                history.map((item, index) => (
                                    <tr key={item.id || index} className="hover:bg-gray-50/50">
                                        <td className="px-4 py-4 font-medium text-gray-900">Report #{item.id}</td>
                                        <td className="px-4 py-4 text-gray-500">{item.created_at || 'Unknown Date'}</td>
                                        <td className="px-4 py-4">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                                Ready
                                            </span>
                                        </td>
                                        <td className="px-4 py-4 text-right">
                                            <div className="flex justify-end space-x-2">
                                                <button
                                                    className="flex items-center space-x-1 px-3 py-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50 transition-colors"
                                                >
                                                    <FileText className="h-4 w-4" />
                                                    <span>PDF</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                )))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ReportsPage;
