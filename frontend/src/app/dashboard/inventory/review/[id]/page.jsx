"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../../lib/api';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Loader2, CheckCircle, AlertTriangle } from 'lucide-react';

export default function ReviewRequestDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [request, setRequest] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const fetchRequest = async () => {
      try {
        const res = await api.get(`/requests/${id}`);
        setRequest(res.data);
        // Initialize items with cost field
        setItems(res.data.items.map(item => ({ ...item, estimatedCost: item.estimatedCost || '' })));
      } catch (err) {
        console.error("Failed to load request", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRequest();
  }, [id]);

  const handleCostChange = (itemId, value) => {
      setItems(items.map(i => i.id === itemId ? { ...i, estimatedCost: value } : i));
  };

  const handleProcess = async () => {
      setProcessing(true);
      try {
          // Prepare payload: { items: [{ itemId, estimatedCost }] }
          const payload = {
              items: items.map(i => ({ itemId: i.id, estimatedCost: i.estimatedCost }))
          };
          
          await api.post(`/requests/${id}/review`, payload);
          
          alert("Request processed successfully!");
          router.replace('/dashboard/inventory/review');
      } catch (err) {
          console.error(err);
          alert("Failed to process request: " + (err.response?.data?.message || err.message));
      } finally {
          setProcessing(false);
      }
  };

  if (loading) return <div className="p-12 text-center">Loading...</div>;
  if (!request) return <div className="p-12 text-center">Request not found</div>;

  return (
    <div className="min-h-screen bg-gray-50/50 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <Breadcrumb items={[
            { label: 'Dashboard', href: '/dashboard/inventory' },
            { label: 'Review Requests', href: '/dashboard/inventory/review' },
            { label: `Request #${request.id.slice(0,6)}`, href: '#' },
        ]} />

        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Review Request</h1>
                <p className="text-gray-500">
                    From <strong>{request.faculty?.username}</strong> for <strong>{request.course?.name || "General Use"}</strong>
                </p>
            </div>
            <div className="bg-white px-4 py-2 rounded-lg border shadow-sm">
                <span className="text-sm text-gray-500">Submitted on</span>
                <div className="font-semibold">{new Date(request.createdAt).toLocaleDateString()}</div>
            </div>
        </div>

        <Card>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-6 py-4 font-semibold text-gray-700">Item Name</th>
                            <th className="px-6 py-4 font-semibold text-gray-700">Specification</th>
                            <th className="px-6 py-4 font-semibold text-gray-700">Req. Qty</th>
                            <th className="px-6 py-4 font-semibold text-gray-700 text-width-[150px]">Estimated Cost (₹)</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {items.map(item => (
                            <tr key={item.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 font-medium">{item.name}</td>
                                <td className="px-6 py-4 text-gray-600">{item.specification}</td>
                                <td className="px-6 py-4">{item.quantity}</td>
                                <td className="px-6 py-4">
                                    <Input 
                                        type="number" 
                                        placeholder="0.00" 
                                        value={item.estimatedCost}
                                        onChange={(e) => handleCostChange(item.id, e.target.value)}
                                        className="w-32"
                                    />
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="p-6 bg-blue-50 border-t border-blue-100 mt-0">
                <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                        <h4 className="font-semibold text-blue-900">Automated Stock Check</h4>
                        <p className="text-sm text-blue-700 mt-1">
                            When you verify this request, the system will automatically check stock levels.
                            If <strong>Stock ≥ 2 × Requested Quantity</strong>, the item will be fulfilled from inventory immediately. 
                            Otherwise, it will be marked for purchase using the estimated cost provided.
                        </p>
                    </div>
                </div>
            </div>

            <div className="p-6 border-t flex justify-end gap-3">
                <Button variant="outline" className="text-red-600 hover:bg-red-50 border-red-200 mr-auto" onClick={async () => {
                    if(!confirm("Reject this request? This cannot be undone.")) return;
                    try {
                        await api.post(`/requests/${id}/reject`, { reason: 'Inventory Rejected' });
                        alert("Request rejected.");
                        router.replace('/dashboard/inventory/review');
                    } catch(err) { alert("Failed to reject"); }
                }}>Reject Request</Button>
                
                <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                <Button onClick={handleProcess} disabled={processing} className="min-w-[150px]">
                    {processing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                    Verify & Process
                </Button>
            </div>
        </Card>
      </div>
    </div>
  );
}
