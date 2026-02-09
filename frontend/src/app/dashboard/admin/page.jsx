"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../lib/api';
import { Users, BookOpen, Activity, ArrowRight, Shield, Database, FileText } from 'lucide-react';

import LogoutButton from '../../../components/ui/LogoutButton';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalCourses: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats');
        setStats(res.data);
      } catch (err) {
        console.error("Failed to load admin stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);
  
  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Premium Header */}
      <div className="relative bg-white border-b overflow-hidden">
        {/* ... */}
        <div className="relative px-8 py-10 max-w-7xl mx-auto">
             <div className="flex justify-between items-center">
                 <div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2 tracking-tight">Admin Console</h1>
                    <p className="text-lg text-gray-500">System configuration and user management.</p>
                 </div>
                 <div className="flex items-center gap-4">
                     <div className="bg-purple-50 text-purple-700 px-4 py-2 rounded-full text-sm font-medium border border-purple-100 flex items-center gap-2">
                         <Shield className="w-4 h-4" />
                         Root Access Active
                     </div>
                     <div className="h-8 w-[1px] bg-gray-200 mx-2"></div>
                     <LogoutButton />
                 </div>
             </div>
        </div>
      </div>

      <div className="p-8 max-w-7xl mx-auto -mt-6">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            <div className="bg-white border rounded-xl p-6 shadow-sm flex items-center gap-4">
                <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
                    <Users className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Total Users</p>
                    <h3 className="text-2xl font-bold text-gray-900">{stats.totalUsers}</h3>
                </div>
            </div>
            
            <div className="bg-white border rounded-xl p-6 shadow-sm flex items-center gap-4">
                <div className="bg-teal-50 p-3 rounded-lg text-teal-600">
                    <BookOpen className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Active Courses</p>
                    <h3 className="text-2xl font-bold text-gray-900">{stats.totalCourses}</h3>
                </div>
            </div>

             <div className="bg-white border rounded-xl p-6 shadow-sm flex items-center gap-4">
                <div className="bg-indigo-50 p-3 rounded-lg text-indigo-600">
                    <Database className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">System Status</p>
                    <h3 className="text-xl font-bold text-green-600">Operational</h3>
                </div>
            </div>
             <div className="bg-white border rounded-xl p-6 shadow-sm flex items-center gap-4">
                <div className="bg-pink-50 p-3 rounded-lg text-pink-600">
                    <Activity className="w-6 h-6" />
                </div>
                <div>
                    <p className="text-sm text-gray-500 font-medium">Uptime</p>
                    <h3 className="text-2xl font-bold text-gray-900">99.9%</h3>
                </div>
            </div>
        </div>

        <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Activity className="w-5 h-5 text-gray-500" /> Management Modules
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* Manage Users */}
            <Link href="/dashboard/admin/users" className="group">
                <div className="h-full bg-white border rounded-2xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                         <div className="bg-blue-50 p-3 rounded-xl">
                            <Users className="w-8 h-8 text-blue-600" />
                        </div>
                        <ArrowRight className="text-gray-300 group-hover:text-blue-500 transition-colors" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Manage Users</h3>
                    <p className="text-gray-500">Create, edit, or remove system accounts for Faculty, Inventory, and Purchasing staff.</p>
                </div>
            </Link>

            {/* Manage Courses */}
             <Link href="/dashboard/admin/courses" className="group">
                <div className="h-full bg-white border rounded-2xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
                    <div className="flex justify-between items-start mb-4">
                         <div className="bg-teal-50 p-3 rounded-xl">
                            <BookOpen className="w-8 h-8 text-teal-600" />
                        </div>
                         <ArrowRight className="text-gray-300 group-hover:text-teal-500 transition-colors" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Manage Courses</h3>
                    <p className="text-gray-500">Update the course catalog, codes, and associated laboratory details.</p>
                </div>
            </Link>

            {/* Request Tracker */}
             <Link href="/dashboard/admin/requests" className="group">
                <div className="h-full bg-white border rounded-2xl p-6 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all relative overflow-hidden">
                     <div className="flex justify-between items-start mb-4">
                         <div className="bg-purple-50 p-3 rounded-xl">
                            <FileText className="w-8 h-8 text-purple-600" />
                        </div>
                         <ArrowRight className="text-gray-300 group-hover:text-purple-500 transition-colors" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Global Request Tracker</h3>
                    <p className="text-gray-500">Monitor all material requests across the entire institution lifecycle.</p>
                </div>
            </Link>

        </div>
    </div>
    </div>
  );
}
