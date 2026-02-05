'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    ClipboardList,
    BarChart3,
    FileText,
    Settings,
    LogOut,
    FlaskConical
} from 'lucide-react';
import apiService from '@/services/api';

interface SidebarProps {
    currentPage: string;
    onNavigate: (page: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentPage, onNavigate }) => {
    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'equipment', label: 'Equipment List', icon: ClipboardList },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'reports', label: 'Reports', icon: FileText },
        { id: 'settings', label: 'Settings', icon: Settings },
    ];

    const handleLogout = () => {
        apiService.clearTokens();
        window.location.href = '/';
    };

    return (
        <div className="h-screen w-64 bg-[#1e293b] text-white flex flex-col flex-shrink-0 transition-all duration-300">
            <div className="p-6 flex items-center space-x-3 border-b border-gray-700">
                <FlaskConical className="h-8 w-8 text-blue-400" />
                <div>
                    <h1 className="font-bold text-lg leading-tight">ChemEng</h1>
                    <p className="text-xs text-gray-400">Analytics</p>
                </div>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentPage === item.id;

                    return (
                        <button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ${isActive
                                    ? 'bg-blue-600 text-white shadow-md'
                                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                                }`}
                        >
                            <Icon className="h-5 w-5" />
                            <span className="font-medium">{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-700">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-white/5 hover:text-white transition-colors duration-200"
                >
                    <LogOut className="h-5 w-5" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
};

export default Sidebar;
