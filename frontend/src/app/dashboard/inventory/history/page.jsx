"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '../../../../lib/api';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Search, Filter, Calendar, Edit2, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function InventoryHistory() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [query, setQuery] = useState('');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      // Build query string
      const params = new URLSearchParams();
      if (query) params.append('query', query);
      if (date) params.append('date', date);
      if (status) params.append('status', status);

      const res = await api.get(`/requests/search?${params.toString()}`);
      setRequests(res.data);
    } catch (err) {
      console.error("Failed to load history", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50/50 p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <Breadcrumb items={[
            { label: 'Dashboard', href: '/dashboard/inventory' },
            { label: 'Request History', href: '#' },
        ]} />

        <div className="flex justify-between items-end">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Past Reviewed Requests</h1>
                <p className="text-gray-500">View history of processed requisitions.</p>
            </div>
        </div>

        {/* Filter Bar */}
        <Card className="p-4">
            <div className="flex flex-col md:flex-row gap-4 items-end">
                <div className="flex-1 w-full">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Search</label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input 
                            placeholder="Course or Item Name..." 
                            className="pl-9"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </div>
                </div>
                <div className="w-full md:w-48">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Date</label>
                    <Input 
                        type="date" 
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                </div>
                <div className="w-full md:w-48">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Status</label>
                    <select 
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="">All Statuses</option>
                        <option value="VERIFIED">Verified</option>
                        <option value="REJECTED">Rejected</option>
                        <option value="SENT_TO_PURCHASING">Purchasing</option>
                        <option value="INVENTORY_FULFILLED">Fulfilled</option>
                    </select>
                </div>
                <Button onClick={fetchRequests}>
                    Filter <Filter className="w-4 h-4 ml-2" />
                </Button>
            </div>
        </Card>

        {/* Results */}
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
            <table className="w-full text-left">
                <thead className="bg-gray-50 border-b">
                    <tr>
                        <th className="px-6 py-4 font-semibold text-gray-700">Date</th>
                        <th className="px-6 py-4 font-semibold text-gray-700">Course / Requestor</th>
                        <th className="px-6 py-4 font-semibold text-gray-700">Items</th>
                        <th className="px-6 py-4 font-semibold text-gray-700">Status</th>
                        <th className="px-6 py-4 font-semibold text-gray-700 text-right">Action</th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {loading ? (
                        <tr><td colSpan="5" className="p-8 text-center text-gray-500">Loading history...</td></tr>
                    ) : requests.length === 0 ? (
                        <tr><td colSpan="5" className="p-8 text-center text-gray-500">No requests found matching criteria.</td></tr>
                    ) : (
                        requests.map(req => (
                            <tr key={req.id} className="hover:bg-gray-50 group transition-colors">
                                <td className="px-6 py-4 text-sm text-gray-600">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="w-4 h-4" />
                                        {new Date(req.createdAt).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center gap-2 mt-1 text-xs text-text-muted">
                                        <Clock className="w-3 h-3" />
                                        {new Date(req.createdAt).toLocaleTimeString()}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="font-medium text-gray-900">{req.course?.name || "General Request"}</div>
                                    <div className="text-sm text-gray-500">by {req.faculty?.username}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="text-sm text-gray-600 max-w-xs truncate">
                                        {req.items.map(i => i.name).join(", ")}
                                    </div>
                                    <div className="text-xs text-blue-600 mt-1">{req.items.length} items total</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
                                        ${req.status === 'VERIFIED' ? 'bg-green-50 text-green-700 border-green-200' :
                                          req.status === 'REJECTED' ? 'bg-red-50 text-red-700 border-red-200' :
                                          req.status === 'REVISED' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                                          'bg-blue-50 text-blue-700 border-blue-200'}`}>
                                        {req.status === 'VERIFIED' && <CheckCircle className="w-3 h-3 mr-1" />}
                                        {req.status === 'REJECTED' && <XCircle className="w-3 h-3 mr-1" />}
                                        {req.status.replace(/_/g, " ")}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <Link href={`/dashboard/inventory/review/${req.id}`}>
                                        <Button variant="ghost" size="sm" className="text-gray-600 hover:text-blue-600">
                                            <Edit2 className="w-4 h-4 mr-1" />
                                            Revise
                                        </Button>
                                    </Link>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
}
