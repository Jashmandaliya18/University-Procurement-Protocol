"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../../lib/api';
import Card from '@/components/ui/Card';
import Breadcrumb from '@/components/ui/Breadcrumb';

export default function RequestHistoryPage() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    // Search State
    const [query, setQuery] = useState('');
    const [date, setDate] = useState('');

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if(query) params.append('query', query);
            if(date) params.append('date', date);
            
            const url = (query || date) ? `/requests/search?${params.toString()}` : '/requests/my-requests';
            
            const res = await api.get(url);
            setRequests(res.data);
        } catch (err) {
            console.error("Failed to load requests", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <Breadcrumb />
            <div className="flex justify-between items-end mb-6">
                <h1 className="text-3xl font-bold text-primary">Past Requests & Status</h1>
            </div>

            {/* Search Controls */}
            <Card className="p-4 mb-8 bg-white/50 backdrop-blur">
                <div className="flex flex-col md:flex-row gap-4 items-end">
                     <div className="flex-1 w-full">
                        <label className="text-sm font-medium text-gray-700 mb-1 block">Search</label>
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                className="flex-1 px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Search by Course or Item Name..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && fetchRequests()}
                            />
                        </div>
                    </div>
                    <div className="w-full md:w-48">
                        <label className="text-sm font-medium text-gray-700 mb-1 block">Date</label>
                        <input 
                            type="date"
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                        />
                    </div>
                    <button 
                        onClick={fetchRequests}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                    >
                        Search
                    </button>
                </div>
            </Card>
            
            <div className="grid gap-6">
                {requests.length === 0 ? (
                    <p className="text-text-muted">No requests found.</p>
                ) : (
                    requests.map(req => (
                        <Card key={req.id} className="hover:border-primary/30 transition-colors">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-semibold text-lg">{req.course?.name}</h3>
                                    <p className="text-sm text-text-muted">ID: {req.id.slice(0, 8)}...</p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(req.status)}`}>
                                    {req.status}
                                </div>
                            </div>
                            
                            <div className="mb-4">
                                <p className="text-sm font-medium mb-2">{req.items?.length} Items:</p>
                                <ul className="list-disc list-inside text-sm text-text-muted">
                                    {req.items?.slice(0, 3).map(item => (
                                        <li key={item.id}>{item.name} ({item.quantity})</li>
                                    ))}
                                    {req.items?.length > 3 && <li>...</li>}
                                </ul>
                            </div>

                            <div className="text-xs text-text-muted border-t pt-2">
                                Submitted on: {new Date(req.createdAt).toLocaleDateString()}
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}

function getStatusColor(status) {
    switch (status) {
        case 'SUBMITTED': return 'bg-blue-50 text-blue-700 border-blue-200';
        case 'APPROVED': return 'bg-green-50 text-green-700 border-green-200';
        case 'REJECTED': return 'bg-red-50 text-red-700 border-red-200';
        default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
}
