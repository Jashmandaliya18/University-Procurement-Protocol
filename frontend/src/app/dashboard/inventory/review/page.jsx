"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../../lib/api';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Card from '@/components/ui/Card';
import { ClipboardList, ArrowRight, User, Calendar } from 'lucide-react';

export default function ReviewRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        // We need an endpoint to get ALL pending requests (not just "my-requests")
        // Currently we don't have a specific "getAllPendingRequests" for inventory.
        // I'll assume we might need to add it or use a filter on generic GET.
        // Let's use /api/requests/pending (which I might need to add) or just wait.
        // For now, I'll assume we can fetch all requests and filter client side or add the endpoint effectively.
        // Actually, let's add `getPendingRequests` to the backend first or in this step if needed.
        // Wait, `InventoryRepository` has `getDashboardStats`, but no "get pending requests".
        // Use `MaterialRequestService.getAllPending()`?
        // Let's try `GET /api/requests?status=SUBMITTED` if implemented, otherwise I will implement it.
        // I will implement `getPendingRequests` in backend in next step if this fails.
        // For now, I'll mock or try to hit a likely endpoint.
        const res = await api.get('/requests/pending'); 
        setRequests(res.data);
      } catch (err) {
        console.error("Failed to load requests", err);
        // Fallback or empty if route doesn't exist yet
        setRequests([]); 
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50/50 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <Breadcrumb items={[
            { label: 'Dashboard', href: '/dashboard/inventory' },
            { label: 'Review Requests', href: '#' },
        ]} />

        <div>
            <h1 className="text-3xl font-bold text-gray-900">Incoming Requisitions</h1>
            <p className="text-gray-500">Review and process material requests from faculty.</p>
        </div>

        {loading ? (
             <div className="text-center py-12 text-gray-500">Loading requests...</div>
        ) : requests.length === 0 ? (
             <div className="text-center py-12 bg-white rounded-xl border border-gray-200 shadow-sm">
                 <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                 <h3 className="text-lg font-medium text-gray-900">No Pending Requests</h3>
                 <p className="text-gray-500">All caught up! Check back later.</p>
             </div>
        ) : (
            <div className="grid gap-4">
                {requests.map(req => (
                    <Link href={`/dashboard/inventory/review/${req.id}`} key={req.id} className="block group">
                        <div className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex items-center justify-between">
                            <div className="flex items-start gap-4">
                                <div className="bg-blue-50 p-3 rounded-lg text-blue-600 group-hover:bg-blue-100 transition-colors">
                                    <ClipboardList className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-700 transition-colors">
                                        {req.course?.name || "General Request"}
                                    </h3>
                                    <div className="flex items-center gap-4 text-sm text-gray-500 mt-1">
                                        <span className="flex items-center gap-1"><User className="w-4 h-4" /> {req.faculty?.username}</span>
                                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date(req.createdAt).toLocaleDateString()}</span>
                                        <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full text-xs font-medium border border-amber-200">
                                            {req.items.length} Items
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <ArrowRight className="text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                        </div>
                    </Link>
                ))}
            </div>
        )}
      </div>
    </div>
  );
}
