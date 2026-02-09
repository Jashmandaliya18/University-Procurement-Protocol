"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../../lib/api';
import { ArrowLeft, Package, Clock, User, CheckCircle, Search, Calendar } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Breadcrumb from '@/components/ui/Breadcrumb';

export default function PurchasingHistoryPage() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const res = await api.get('/purchasing/history');
                setRequests(res.data);
            } catch (err) {
                console.error("Failed to load history", err);
            } finally {
                setLoading(false);
            }
        };
        fetchRequests();
    }, []);

    const filteredRequests = requests.filter(req => 
        req.course?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.id?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-gray-50/50 p-8">
            <div className="max-w-6xl mx-auto space-y-8">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <Breadcrumb items={[
                            { label: 'Dashboard', href: '/dashboard/purchasing' },
                            { label: 'History', href: '#' },
                        ]} />
                        <h1 className="text-3xl font-bold text-gray-900 mt-2">Processed Requests</h1>
                        <p className="text-gray-500">View past requests that have been ordered and finalized.</p>
                    </div>
                </div>

                {/* Filters */}
                <Card>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input 
                            type="text"
                            placeholder="Search History..." 
                            className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </Card>

                {/* Requests List */}
                {loading ? (
                    <div className="space-y-4 animate-pulse">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-20 bg-gray-200 rounded-xl"></div>
                        ))}
                    </div>
                ) : filteredRequests.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                        <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-medium text-gray-900">No History Found</h3>
                        <p className="text-gray-500">Processed requests will appear here.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {filteredRequests.map((request) => (
                            <div key={request.id} className="bg-white border rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-sm transition-shadow">
                                
                                <div className="flex items-start gap-4">
                                    <div className="bg-green-50 p-3 rounded-lg">
                                        <CheckCircle className="w-6 h-6 text-green-600" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-mono text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                                #{request.id.slice(0, 8)}
                                            </span>
                                            <span className="text-xs text-gray-400 flex items-center gap-1">
                                                <Calendar className="w-3 h-3" /> 
                                                {new Date(request.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900">
                                            {request.course?.name || "General Request"}
                                        </h3>
                                        <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                            <span>{request.items?.length || 0} Items</span>
                                            <span>•</span>
                                            <span className="text-green-600 font-medium">Order Placed</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <Link href={`/dashboard/purchasing/quotations/${request.id}`}>
                                        <Button variant="outline" size="sm">
                                            View CST
                                        </Button>
                                    </Link>
                                    <Link href={`/dashboard/purchasing/requests/${request.id}`}>
                                        <Button variant="ghost" size="sm">
                                            Details
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
