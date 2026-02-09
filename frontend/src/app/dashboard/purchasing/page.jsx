"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../lib/api';
import { Truck, ShoppingCart, FileText, TrendingUp, Users, Package, AlertCircle, ArrowRight, Clock } from 'lucide-react';

import LogoutButton from '../../../components/ui/LogoutButton';

export default function PurchasingDashboard() {
  const [stats, setStats] = useState({ totalSuppliers: 0, pendingRequests: 0, activeQuotations: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/purchasing/stats');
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
      {/* Premium Header */}
      <div className="relative bg-white border-b overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ backgroundImage: 'radial-gradient(circle at 10px 10px, #000 1px, transparent 0)', backgroundSize: '30px 30px' }}>
        </div>
        <div className="relative px-8 py-10 max-w-7xl mx-auto">
             <div className="flex justify-between items-center">
                 <div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2 tracking-tight">Purchasing Dashboard</h1>
                    <p className="text-lg text-gray-500">Manage suppliers, RFQs, and procurement.</p>
                 </div>
                 <div className="flex items-center gap-4">
                     <div className="bg-purple-50 text-purple-700 px-4 py-2 rounded-full text-sm font-medium border border-purple-100 flex items-center gap-2">
                         <span className="relative flex h-2 w-2">
                           <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                           <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                         </span>
                         Active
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
            <div className="bg-white border rounded-xl p-5 shadow-sm flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm font-medium mb-1">Registered Suppliers</p>
                    <h3 className="text-3xl font-bold text-gray-900">{stats.totalSuppliers}</h3>
                </div>
                <div className="bg-blue-50 p-3 rounded-lg">
                    <Truck className="w-6 h-6 text-blue-600" />
                </div>
            </div>
            
            <div className="bg-white border rounded-xl p-5 shadow-sm flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm font-medium mb-1">Pending Requests</p>
                    <h3 className="text-3xl font-bold text-amber-600">{stats.pendingRequests}</h3>
                </div>
                <div className="bg-amber-50 p-3 rounded-lg">
                    <ShoppingCart className="w-6 h-6 text-amber-600" />
                </div>
            </div>

            <div className="bg-white border rounded-xl p-5 shadow-sm flex items-center justify-between">
                <div>
                    <p className="text-gray-500 text-sm font-medium mb-1">Active Quotations</p>
                    <h3 className="text-3xl font-bold text-green-600">{stats.activeQuotations}</h3>
                </div>
                <div className="bg-green-50 p-3 rounded-lg">
                    <FileText className="w-6 h-6 text-green-600" />
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Hero Card: Process Requests */}
            <Link href="/dashboard/purchasing/requests" className="lg:col-span-2 group">
                <div className="h-full bg-gradient-to-br from-white to-purple-50 border border-purple-100 rounded-2xl p-8 shadow-sm hover:shadow-md transition-all relative overflow-hidden group-hover:border-purple-300">
                    <div className="absolute right-0 top-0 w-64 h-64 bg-purple-100/50 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                    
                    <div className="relative z-10 flex flex-col h-full justify-between">
                        <div className="flex items-start justify-between">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-4">Process Requests</h2>
                                <p className="text-gray-600 max-w-md text-lg leading-relaxed">
                                    View material requests forwarded from Inventory. Generate RFQs and send to matching suppliers.
                                </p>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-purple-50">
                                <TrendingUp className="w-10 h-10 text-purple-600" />
                            </div>
                        </div>
                        
                        <div className="mt-8 flex items-center text-purple-700 font-semibold group-hover:translate-x-1 transition-transform">
                            View Purchase Queue <ArrowRight className="ml-2 w-5 h-5" />
                        </div>
                    </div>
                </div>
            </Link>

            {/* Side Grid */}
            <div className="space-y-6">
                
                {/* Manage Suppliers */}
                <Link href="/dashboard/purchasing/suppliers" className="block group">
                    <div className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition-all flex items-center gap-5">
                       <div className="bg-gray-50 p-3 rounded-lg group-hover:bg-gray-100 transition-colors">
                           <Users className="w-8 h-8 text-gray-700" />
                       </div>
                       <div>
                           <h3 className="text-xl font-bold text-gray-800">Manage Suppliers</h3>
                           <p className="text-gray-500 text-sm">Add/Edit vendors & materials.</p>
                       </div>
                    </div>
                </Link>

                {/* Comparative Statements */}
                <Link href="/dashboard/purchasing/comparisons" className="block group">
                    <div className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition-all flex items-center gap-5">
                       <div className="bg-gray-50 p-3 rounded-lg group-hover:bg-gray-100 transition-colors">
                           <FileText className="w-8 h-8 text-gray-700" />
                       </div>
                       <div>
                           <h3 className="text-xl font-bold text-gray-800">Quotations (CST)</h3>
                           <p className="text-gray-500 text-sm">Compare and select bids.</p>
                       </div>
                    </div>
                </Link>

                
                {/* History Link */}
                <Link href="/dashboard/purchasing/history" className="block group">
                    <div className="bg-white border rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition-all flex items-center gap-5">
                       <div className="bg-gray-50 p-3 rounded-lg group-hover:bg-gray-100 transition-colors">
                           <Clock className="w-8 h-8 text-gray-700" />
                       </div>
                       <div>
                           <h3 className="text-xl font-bold text-gray-800">History</h3>
                           <p className="text-gray-500 text-sm">View processed requests.</p>
                       </div>
                    </div>
                </Link>

            </div>
        </div>
      </div>
    </div>
  );
}
