"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../lib/api';
import { Box, ClipboardList, Clock, Package, ArrowRight, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

import LogoutButton from '../../../components/ui/LogoutButton';

export default function FacultyDashboard() {
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/requests/stats');
        setStats(res.data);
      } catch (err) {
        console.error("Failed to load stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* Premium Header with Background Pattern */}
      <div className="relative bg-white border-b overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ backgroundImage: 'radial-gradient(circle at 10px 10px, #000 1px, transparent 0)', backgroundSize: '30px 30px' }}>
        </div>
        <div className="relative px-8 py-10 max-w-7xl mx-auto">
             <div className="flex justify-between items-center">
                 <div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2 tracking-tight">Faculty Dashboard</h1>
                    <p className="text-lg text-gray-500">Manage course materials and requisitions effortlessly.</p>
                 </div>
                 <div className="flex items-center gap-4">
                     <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium border border-blue-100 flex items-center gap-2">
                         <span className="relative flex h-2 w-2">
                           <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                           <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                         </span>
                         System Active
                     </div>
                     <div className="h-8 w-[1px] bg-gray-200 mx-2"></div>
                     <LogoutButton />
                 </div>
             </div>
        </div>
      </div>

      <div className="p-8 max-w-7xl mx-auto -mt-6">
        
        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-[#FFF8E1] border border-[#FFE082] rounded-xl p-4 flex items-center justify-between shadow-sm">
                <span className="text-[#B00020] font-medium text-lg flex items-center gap-2">
                    <AlertCircle className="w-5 h-5" /> Pending Requests
                </span>
                <span className="text-2xl font-bold text-gray-800">{stats.pending}</span>
            </div>
            
            <div className="bg-[#E8F5E9] border border-[#A5D6A7] rounded-xl p-4 flex items-center justify-between shadow-sm">
                <span className="text-[#1B5E20] font-medium text-lg flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" /> Approved
                </span>
                <span className="text-2xl font-bold text-gray-800">{stats.approved}</span>
            </div>

            <div className="bg-[#FFEBEE] border border-[#EF9A9A] rounded-xl p-4 flex items-center justify-between shadow-sm">
                <span className="text-[#B71C1C] font-medium text-lg flex items-center gap-2">
                    <XCircle className="w-5 h-5" /> Rejected
                </span>
                <span className="text-2xl font-bold text-gray-800">{stats.rejected}</span>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Hero Card: Request Material */}
            <Link href="/dashboard/faculty/request" className="lg:col-span-2 group">
                <div className="h-full bg-gradient-to-br from-white to-blue-50 border border-blue-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all relative overflow-hidden group-hover:border-blue-300">
                    <div className="absolute right-0 top-0 w-64 h-64 bg-blue-100/50 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    
                    <div className="relative z-10 flex flex-col h-full justify-between">
                        <div className="flex items-start justify-between">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-4">Request Material</h2>
                                <p className="text-gray-600 max-w-md text-lg leading-relaxed">
                                    Submit a new requisition for laboratory equipment, consumables, or specialized course resources.
                                </p>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-blue-50">
                                <Package className="w-10 h-10 text-blue-600" />
                            </div>
                        </div>
                        
                        <div className="mt-8 flex items-center text-blue-700 font-semibold group-hover:translate-x-1 transition-transform">
                            Start Request <ArrowRight className="ml-2 w-5 h-5" />
                        </div>
                    </div>
                </div>
            </Link>

            {/* Side Grid */}
            <div className="space-y-6">
                
                {/* View Inventory */}
                <Link href="/dashboard/faculty/inventory" className="block group">
                    <div className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition-all flex items-center gap-5">
                       <div className="bg-gray-50 p-3 rounded-lg group-hover:bg-gray-100 transition-colors">
                           <ClipboardList className="w-8 h-8 text-gray-700" />
                       </div>
                       <div>
                           <h3 className="text-xl font-bold text-gray-800">View Inventory</h3>
                           <p className="text-gray-500 text-sm">Check stock levels.</p>
                       </div>
                    </div>
                </Link>

                {/* Request Status */}
                <Link href="/dashboard/faculty/status" className="block group">
                    <div className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition-all flex items-center gap-5">
                       <div className="bg-gray-50 p-3 rounded-lg group-hover:bg-gray-100 transition-colors">
                           <Clock className="w-8 h-8 text-gray-700" />
                       </div>
                       <div>
                           <h3 className="text-xl font-bold text-gray-800">Request Status</h3>
                           <p className="text-gray-500 text-sm">Track your requisitions.</p>
                       </div>
                    </div>
                </Link>

                {/* Past Requests */}
                <Link href="/dashboard/faculty/history" className="block group">
                    <div className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition-all flex items-center gap-5">
                       <div className="bg-gray-50 p-3 rounded-lg group-hover:bg-gray-100 transition-colors">
                           <Box className="w-8 h-8 text-gray-700" />
                       </div>
                       <div>
                           <h3 className="text-xl font-bold text-gray-800">Past Requests</h3>
                           <p className="text-gray-500 text-sm">Archive of previous orders.</p>
                       </div>
                    </div>
                </Link>

            </div>
        </div>
    </div>
    </div>
  );
}
