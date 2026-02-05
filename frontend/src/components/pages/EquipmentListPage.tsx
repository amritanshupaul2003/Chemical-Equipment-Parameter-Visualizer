'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Search,
    Filter,
    Download,
    Upload,
    CheckCircle2,
    XCircle,
    AlertTriangle,
    Wrench,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import apiService from '@/services/api';

interface EquipmentListPageProps {
    datasetId?: number;
}

const EquipmentListPage: React.FC<EquipmentListPageProps> = ({ datasetId }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('All');
    const [equipment, setEquipment] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    React.useEffect(() => {
        if (datasetId) {
            loadEquipment(datasetId);
        } else {
            setEquipment([]);
        }
    }, [datasetId]);

    const loadEquipment = async (id: number) => {
        setLoading(true);
        try {
            // We use getDatasetSummary which returns equipment list inside it
            const response = await apiService.getDatasetSummary(id);
            if (response.data.equipment) {
                setEquipment(response.data.equipment);
            }
        } catch (error) {
            console.error('Failed to load equipment:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Active': return 'text-green-600 bg-green-50 border-green-200';
            case 'Maintenance': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'Offline': return 'text-red-600 bg-red-50 border-red-200';
            default: return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Active': return <CheckCircle2 className="h-4 w-4 mr-2" />;
            case 'Maintenance': return <Wrench className="h-4 w-4 mr-2" />;
            case 'Offline': return <XCircle className="h-4 w-4 mr-2" />;
            default: return null;
        }
    };

    // Filter logic
    const filteredEquipment = equipment.filter(item => {
        const matchesSearch = (item.equipment_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.id || '').toString().toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = filterType === 'All' || item.equipment_type === filterType;
        return matchesSearch && matchesType;
    });

    if (!datasetId) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center">
                <AlertTriangle className="h-12 w-12 text-yellow-500 mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No Dataset Selected</h3>
                <p className="text-gray-500 mt-2">Please select or upload a dataset from the Dashboard to view equipment.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Equipment Inventory</h2>
            </div>

            <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 space-y-4">
                {/* Toolbar */}
                <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center space-x-4 w-full md:w-auto flex-1">
                        <div className="relative w-full md:w-80">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search Inventory..."
                                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="flex items-center space-x-2">
                            <span className="text-sm text-gray-500">Filter by:</span>
                            <select
                                className="border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                            >
                                <option value="All">All types</option>
                                <option value="Vessel">Vessel</option>
                                <option value="Exchanger">Exchanger</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
                        <Button variant="outline" className="flex items-center space-x-2">
                            <Upload className="h-4 w-4" />
                            <span>Upload CSV</span>
                        </Button>
                        <Button className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-800">
                            <Download className="h-4 w-4" />
                            <span>Export</span>
                        </Button>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-200">
                            <tr>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Equipment ID</th>
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3">Type</th>
                                <th className="px-4 py-3 text-right">Flowrate (L/min)</th>
                                <th className="px-4 py-3 text-right">Pressure (bar)</th>
                                <th className="px-4 py-3 text-right">Temperature (°C)</th>
                                <th className="px-4 py-3 text-right">Last Calibration</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">Loading equipment data...</td>
                                </tr>
                            ) : filteredEquipment.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">No equipment found matching criteria</td>
                                </tr>
                            ) : (
                                filteredEquipment.map((item, index) => (
                                    <motion.tr
                                        key={index}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        className="hover:bg-gray-50/50 transition-colors"
                                    >
                                        <td className="px-4 py-3">
                                            {/* Assuming status is part of the data or we default to Active for now since CSV might not have it */}
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(item.status || 'Active')}`}>
                                                {getStatusIcon(item.status || 'Active')}
                                                {item.status || 'Active'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-medium text-gray-900">{item.id || index + 1}</td>
                                        <td className="px-4 py-3 text-gray-700">{item.equipment_name || 'Unknown'}</td>
                                        <td className="px-4 py-3 text-gray-600">{item.equipment_type}</td>
                                        <td className="px-4 py-3 text-right tabular-nums text-gray-700">{Number(item.flowrate || 0).toFixed(1)}</td>
                                        <td className="px-4 py-3 text-right tabular-nums text-gray-700">{Number(item.pressure || 0).toFixed(1)}</td>
                                        <td className="px-4 py-3 text-right tabular-nums text-gray-700">{Number(item.temperature || 0).toFixed(1)}</td>
                                        <td className="px-4 py-3 text-right text-gray-500">{item.calibration || 'N/A'}</td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination (Simplified for now) */}
                <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                    <div className="text-sm text-gray-500">
                        Showing <span className="font-medium">{filteredEquipment.length}</span> results
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EquipmentListPage;
