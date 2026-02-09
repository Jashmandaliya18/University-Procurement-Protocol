"use client";

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Card from '@/components/ui/Card';
import { FileText, Search, Download, ExternalLink } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge';

export default function RequestTracker() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const res = await api.get('/admin/requests');
            setRequests(res.data);
        } catch (error) {
            console.error("Failed to load requests", error);
        } finally {
            setLoading(false);
        }
    };

    const filteredRequests = requests.filter(req => 
        req.faculty?.username?.toLowerCase().includes(query.toLowerCase()) ||
        req.course?.name?.toLowerCase().includes(query.toLowerCase()) ||
        req.course?.code?.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <Breadcrumb />
            
            <div className="flex justify-between items-end mb-6">
                 <div>
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                        <FileText className="w-8 h-8 text-purple-600" />
                        Global Request Tracker
                    </h1>
                    <p className="text-gray-500 mt-1">Audit log of all material requisitions.</p>
                </div>
            </div>

            <Card className="p-4 mb-8 bg-white/50 backdrop-blur border border-purple-100">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                        type="text" 
                        placeholder="Search by faculty, course, or code..." 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
            </Card>

            <Card className="overflow-hidden border-0 shadow-lg">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="p-4 font-semibold text-gray-600">ID</th>
                                <th className="p-4 font-semibold text-gray-600">Date</th>
                                <th className="p-4 font-semibold text-gray-600">Faculty</th>
                                <th className="p-4 font-semibold text-gray-600">Course</th>
                                <th className="p-4 font-semibold text-gray-600">Items</th>
                                <th className="p-4 font-semibold text-gray-600">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" className="p-8 text-center text-gray-500">Loading tracking data...</td></tr>
                            ) : filteredRequests.map((req) => (
                                <tr key={req.id} className="border-b border-gray-50 hover:bg-purple-50/10 transition-colors">
                                    <td className="p-4 font-mono text-xs text-gray-400">#{req.id.slice(0, 8)}</td>
                                    <td className="p-4 text-sm text-gray-600 w-32">{formatDate(req.createdAt)}</td>
                                    <td className="p-4 font-medium text-gray-900">{req.faculty?.username || 'Unknown'}</td>
                                    <td className="p-4 text-gray-700">
                                        {req.course ? (
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-xs text-purple-600">{req.course.code}</span>
                                                <span className="text-sm">{req.course.name}</span>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400 text-sm italic">General Store</span>
                                        )}
                                    </td>
                                    <td className="p-4">
                                        <div className="flex flex-wrap gap-1">
                                            {req.items?.slice(0, 3).map((item, idx) => (
                                                <span key={idx} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs border border-gray-200">
                                                    {item.name}
                                                </span>
                                            ))}
                                            {req.items?.length > 3 && <span className="text-xs text-gray-500">+{req.items.length - 3} more</span>}
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        <StatusBadge status={req.status} />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
