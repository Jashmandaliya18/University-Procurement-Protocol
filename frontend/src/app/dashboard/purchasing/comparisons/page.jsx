"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../../lib/api';
import { ArrowLeft, FileText, Clock, User, ArrowRight, Filter, Search } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Breadcrumb from '@/components/ui/Breadcrumb';

export default function ComparisonsPage() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                // We fetch the same purchasing requests, but we might want to filter for those that have quotations
                // For now, listing all 'SENT_TO_PURCHASING' requests is a good start as they are potential candidates for CST
                const res = await api.get('/purchasing/requests');
                setRequests(res.data);
            } catch (err) {
                console.error("Failed to load requests", err);
            } finally {
                setLoading(false);
            }
        };
        fetchRequests();
    }, []);

    const filteredRequests = requests.filter(req => 
        req.course?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.faculty?.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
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
                            { label: 'Comparative Statements', href: '#' },
                        ]} />
                        <h1 className="text-3xl font-bold text-gray-900 mt-2">Quotations & Comparisons</h1>
                        <p className="text-gray-500">View and compare quotations from multiple suppliers (CST).</p>
                    </div>
                </div>

                {/* Filters */}
                <Card>
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input 
                                type="text"
                                placeholder="Search by ID, Course, or Faculty..." 
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Button variant="outline" className="flex items-center gap-2 text-gray-600">
                             <Filter className="w-4 h-4" /> Filter Status
                        </Button>
                    </div>
                </Card>

                {/* Requests List */}
                {loading ? (
                    <div className="space-y-4 animate-pulse">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
                        ))}
                    </div>
                ) : filteredRequests.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
                        <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-xl font-medium text-gray-900">No Active Requests</h3>
                        <p className="text-gray-500">No requests available for comparison at the moment.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {filteredRequests.map((request) => (
                            <div key={request.id} className="group bg-white border rounded-xl p-5 hover:shadow-md transition-all hover:border-purple-200 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                
                                <div className="flex items-start gap-4">
                                    <div className="bg-purple-50 p-3 rounded-lg group-hover:bg-purple-100 transition-colors">
                                        <FileText className="w-6 h-6 text-purple-600" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="font-mono text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                                #{request.id.slice(0, 8)}
                                            </span>
                                            <span className="text-xs text-gray-400 flex items-center gap-1">
                                                <Clock className="w-3 h-3" /> 
                                                {new Date(request.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-purple-700 transition-colors">
                                            {request.course?.name || "General Request"}
                                        </h3>
                                        <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                            <span className="flex items-center gap-1">
                                                <User className="w-4 h-4" /> {request.faculty?.username || "Unknown"}
                                            </span>
                                            <span>•</span>
                                            <span>{request.items?.length || 0} Items</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0">
                                    <div className="flex flex-col items-end mr-4">
                                        <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Status</span>
                                        <span className="bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-sm font-semibold border border-amber-100">
                                            {request.status.replace(/_/g, ' ')}
                                        </span>
                                    </div>
                                    
                                    <Link href={`/dashboard/purchasing/quotations/${request.id}`}>
                                        <Button className="bg-purple-600 hover:bg-purple-700 group-hover:translate-x-1 transition-transform">
                                            View CST <ArrowRight className="ml-2 w-4 h-4" />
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
