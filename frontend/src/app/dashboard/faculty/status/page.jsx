"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../../lib/api';
import Card from '@/components/ui/Card';
import Breadcrumb from '@/components/ui/Breadcrumb';
import CustomTimeline from '@/components/ui/CustomTimeline';

export default function RequestTimelinePage() {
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
            
            // If no filters, maybe use default my-requests? 
            // Or just use search endpoint which handles facultyId scope now.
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
            <h1 className="text-3xl font-bold text-primary mb-6">Request Status Timeline</h1>
            
            <div className="space-y-8">
                {requests.length === 0 ? (
                    <p className="text-text-muted">No active requests found.</p>
                ) : (
                    requests.map(req => (
                        <Card key={req.id} className="pb-12">
                            <div className="mb-12 border-b pb-4">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <h2 className="text-xl font-semibold text-primary">{req.course?.name}</h2>
                                        <p className="text-text-muted text-sm">Request ID: {req.id.split('-')[0]}</p>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-sm text-text-muted">Current Status</div>
                                        <div className="font-medium text-text-primary">{req.status.replace(/_/g, ' ')}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Enhanced Timeline Component */}
                            <CustomTimeline currentStatus={req.status} history={req.history} />
                            
                            <div className="mt-12">
                                <h3 className="text-sm font-semibold mb-2">Items Requested:</h3>
                                <div className="flex flex-wrap gap-2">
                                    {req.items?.map(item => (
                                        <span key={item.id} className="px-3 py-1 bg-surface border rounded text-sm text-text-muted">
                                            {item.name} (x{item.quantity})
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}
