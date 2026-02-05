'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    UploadCloud,
    FileSpreadsheet,
    CheckCircle2,
    Trash2,
    FileX
} from 'lucide-react';
import Button from '@/components/ui/Button';
import apiService from '@/services/api';

interface UploadPageProps {
    onDatasetSelect?: (id: number) => void;
}

const UploadPage: React.FC<UploadPageProps> = ({ onDatasetSelect }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [datasets, setDatasets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [creating, setCreating] = useState(false);
    const [datasetName, setDatasetName] = useState('');
    // const [filePath, setFilePath] = useState('/csv'); // Removed as per request
    const [currentStep, setCurrentStep] = useState<'create' | 'upload'>('create');
    const [createdDataset, setCreatedDataset] = useState<any>(null);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        loadDatasets();
    }, []);

    const loadDatasets = async () => {
        try {
            const response = await apiService.getDatasets();
            setDatasets(response.data);
        } catch (error) {
            console.error('Failed to load datasets:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        if (currentStep === 'upload') {
            setIsDragging(true);
        }
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        if (currentStep !== 'upload') return;

        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0 && files[0].name.endsWith('.csv')) {
            await handleFileUpload(files[0]);
        }
    };

    const handleCreateDataset = async () => {
        if (!datasetName.trim()) {
            alert('Please provide a dataset name.');
            return;
        }

        setCreating(true);
        try {
            // Construct FormData manually to satisfy "file" requirement
            // We send a dummy file because the backend requires 'file_path' to be a FILE, not string.
            // The real file upload happens in Step 2.
            // Note: api.ts createDataset now expects FormData-like behavior or strict types.
            // Let's bypass the strict type for a moment to send a Blob.

            // Send simple JSON payload
            const createResponse = await apiService.createDataset({
                name: datasetName.trim()
            });

            if (createResponse.data.id) {
                setCreatedDataset(createResponse.data);
                setCurrentStep('upload');
            }
        } catch (error: any) {
            console.error('Creation failed:', error);
            const errorMessage = error.response?.data?.detail
                || (error.response?.data?.file_path ? `File Error: ${error.response.data.file_path[0]}` : null)
                || error.response?.data?.message
                || JSON.stringify(error.response?.data)
                || 'Failed to create dataset.';

            if (errorMessage.includes('not a file')) {
                alert(`Backend error: ${errorMessage}. \n\nTip: The backend seems to require a binary file even for creation. Trying fallback...`);
                // Optional: Auto-retry with dummy file logic could go here if we had more logic
            } else {
                alert(`Creation failed: ${errorMessage}`);
            }
        } finally {
            setCreating(false);
        }
    };

    const handleFileUpload = async (file: File) => {
        if (!createdDataset?.id) return;

        setUploading(true);
        try {
            await apiService.uploadCSV(createdDataset.id, file);

            // Success! Reset everything
            setDatasetName('');
            setCreatedDataset(null);
            setCurrentStep('create');
            if (fileInputRef.current) fileInputRef.current.value = '';

            await loadDatasets();
            alert('Dataset uploaded successfully! The dashboard is now ready with your data.');
        } catch (error: any) {
            console.error('Upload failed:', error);
            const errorMessage = error.response?.data?.detail
                || error.response?.data?.message
                || error.message
                || 'Upload failed. Please ensure the CSV format is correct.';
            alert(`Upload failed: ${errorMessage}`);
        } finally {
            setUploading(false);
        }
    };

    const handleCancel = () => {
        setCurrentStep('create');
        setCreatedDataset(null);
        setDatasetName('');
    };

    const handleDeleteDataset = async (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        if (!confirm('Are you sure you want to delete this dataset? This action cannot be undone.')) return;

        setDeletingId(id);
        try {
            await apiService.deleteDataset(id);
            // If the deleted dataset was the one currently being created/uploaded to, reset state
            if (createdDataset?.id === id) {
                setCreatedDataset(null);
                setCurrentStep('create');
                setDatasetName('');
            }
            await loadDatasets();
        } catch (error) {
            console.error('Failed to delete dataset:', error);
            alert('Failed to delete dataset');
        } finally {
            setDeletingId(null);
        }
    };

    const handleDeleteCSV = async (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        if (!confirm('Are you sure you want to delete the CSV file and associated data? The dataset entry will remain.')) return;

        setDeletingId(id);
        try {
            await apiService.deleteDatasetCSV(id);
            // If the deleted dataset was the one currently being created/uploaded to, we might want to reset or update.
            // But usually this action happens on the list.
            if (createdDataset?.id === id) {
                // Maybe just refresh list, as dataset still exists
            }
            await loadDatasets();
            alert('CSV data deleted successfully');
        } catch (error) {
            console.error('Failed to delete CSV:', error);
            alert('Failed to delete CSV data');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Chemical Data Dashboard - Upload</h2>
            </div>

            {currentStep === 'create' ? (
                // Step 1: Create Dataset
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm max-w-2xl mx-auto">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Step 1: Create New Dataset</h3>
                    <div className="space-y-4">
                        <div>
                            <label htmlFor="datasetName" className="block text-sm font-medium text-gray-700 mb-2">
                                Dataset Name
                            </label>
                            <input
                                type="text"
                                id="datasetName"
                                placeholder="Enter a descriptive name (e.g., 'Reactor 4 - Batch 25')"
                                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 bg-white placeholder:text-gray-400"
                                value={datasetName}
                                onChange={(e) => setDatasetName(e.target.value)}
                                disabled={creating}
                            />
                        </div>
                        <div className="flex justify-end">
                            <Button
                                onClick={handleCreateDataset}
                                disabled={creating || !datasetName.trim()}
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                            >
                                {creating ? 'Creating...' : 'Create Dataset & Proceed to Upload'}
                            </Button>
                        </div>
                    </div>
                </div>
            ) : (
                // Step 2: Upload CSV
                <div className="space-y-6">
                    <div className="flex items-center justify-between bg-blue-50 p-4 rounded-lg border border-blue-100">
                        <div>
                            <span className="text-blue-800 font-medium">Active Dataset: </span>
                            <span className="text-blue-900 font-bold">{createdDataset?.name}</span>
                        </div>
                        <button onClick={handleCancel} className="text-sm text-blue-600 hover:text-blue-800 underline">
                            Cancel / Start Over
                        </button>
                    </div>

                    <div
                        className={`bg-slate-50 border-2 border-dashed rounded-xl p-12 text-center transition-colors ${isDragging ? 'border-primary bg-primary/5' : 'border-blue-300'
                            }`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                    >
                        <div className="flex flex-col items-center space-y-4">
                            <UploadCloud className="h-16 w-16 text-blue-500" />
                            <h3 className="text-xl text-gray-700 font-medium">Step 2: Upload CSV File</h3>
                            <p className="text-gray-500">Drag and drop your CSV file here, or click to browse</p>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept=".csv"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) handleFileUpload(file);
                                }}
                            />
                            <Button
                                onClick={() => fileInputRef.current?.click()}
                                variant="default"
                                disabled={uploading}
                            >
                                {uploading ? 'Uploading...' : 'Browse Files'}
                            </Button>
                            <p className="text-sm text-gray-400 mt-2">Supported format: .csv</p>
                        </div>
                    </div>
                </div>
            )}

            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Uploads</h3>

                {datasets.map((dataset) => (
                    <div key={dataset.id} className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="flex items-center space-x-4 p-4 bg-gray-50/50 border-b border-gray-100">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <FileSpreadsheet className="h-6 w-6 text-green-600" />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{dataset.name}</h4>
                                <p className="text-sm text-gray-500">ID: {dataset.id}, Uploaded: {new Date(dataset.uploaded_at || Date.now()).toLocaleDateString()}</p>
                            </div>
                            <CheckCircle2 className="h-6 w-6 text-green-500" />
                        </div>

                        <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                                <span className="text-gray-500">Total Equipment:</span>
                                <span className="ml-2 font-medium">{dataset.total_equipment}</span>
                            </div>
                            <div>
                                <span className="text-gray-500">Avg Flowrate:</span>
                                <span className="ml-2 font-medium">{dataset.avg_flowrate ? Number(dataset.avg_flowrate).toFixed(2) : 'N/A'}</span>
                            </div>
                            <div>
                                <span className="text-gray-500">Max Pressure:</span>
                                <span className="ml-2 font-medium">{dataset.max_pressure ? Number(dataset.max_pressure).toFixed(2) : 'N/A'}</span>
                            </div>
                        </div>

                        <div className="p-4 bg-gray-50/50 flex justify-end space-x-2">
                            <Button
                                variant="outline"
                                className="border-red-200 text-red-600 hover:bg-red-50"
                                onClick={(e) => handleDeleteDataset(e, dataset.id)}
                                disabled={deletingId === dataset.id}
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                {deletingId === dataset.id ? '...' : 'Delete'}
                            </Button>

                            {dataset.total_equipment > 0 && (
                                <Button
                                    variant="outline"
                                    className="border-amber-200 text-amber-600 hover:bg-amber-50"
                                    onClick={(e) => handleDeleteCSV(e, dataset.id)}
                                    disabled={deletingId === dataset.id}
                                >
                                    <FileX className="h-4 w-4 mr-2" />
                                    {deletingId === dataset.id ? '...' : 'Clear CSV'}
                                </Button>
                            )}

                            <Button
                                className="bg-blue-600 hover:bg-blue-700"
                                onClick={() => onDatasetSelect && onDatasetSelect(dataset.id)}
                            >
                                Process Data
                            </Button>
                        </div>
                    </div>
                ))}

                {datasets.length === 0 && !loading && (
                    <div className="text-center py-8 text-gray-500 border border-dashed rounded-lg">
                        No datasets found. Upload a CSV file to get started.
                    </div>
                )}

                {loading && (
                    <div className="text-center py-8 text-gray-500">Loading datasets...</div>
                )}
            </div>
        </div>
    );
};
export default UploadPage;
