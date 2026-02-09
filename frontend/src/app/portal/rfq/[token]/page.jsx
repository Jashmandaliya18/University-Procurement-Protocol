"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
// Since this is a public portal, we might need a custom API client or just fetch directly 
// to avoid auth header injection if our global api instance injects generic tokens that might fail.
// However, our global api client injects 'token' from localStorage. 
// A vendor won't have a token. So it should be fine.
import api from '../../../../lib/api'; 
import { Package, Send, CheckCircle } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

export default function VendorPortalRFQ() {
    const { token } = useParams();
    const router = useRouter();
    const [quotation, setQuotation] = useState(null);
    const [items, setItems] = useState([]); // Local state for form items
    const [loading, setLoading] = useState(true);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchQuotation = async () => {
            try {
                // Public endpoint
                const res = await api.get(`/vendor/quotations/${token}`);
                setQuotation(res.data);
                
                // Initialize items based on Request Items, NOT previous quotation items (unless re-edit?)
                // If the quotation has status SUBMITTED, maybe show read-only?
                if (res.data.status === 'SUBMITTED' || res.data.status === 'SELECTED') {
                    setSubmitted(true);
                }

                // Pre-fill items from request
                if (res.data.request && res.data.request.items) {
                    setItems(res.data.request.items.map(reqItem => ({
                        materialName: reqItem.name,
                        quantity: reqItem.quantity,
                        unitPrice: '', // Vendor to fill
                        id: reqItem.id
                    })));
                }
            } catch (err) {
                console.error("Failed to load RFQ", err);
                setError("Invalid or Expired Link");
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchQuotation();
    }, [token]);

    const handlePriceChange = (index, value) => {
        const newItems = [...items];
        newItems[index].unitPrice = value;
        setItems(newItems);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validation
        if (items.some(i => !i.unitPrice || i.unitPrice <= 0)) {
            alert("Please enter valid unit prices for all items.");
            return;
        }

        try {
            await api.post(`/vendor/quotations/${token}`, { items });
            setSubmitted(true);
        } catch (err) {
            alert("Failed to submit quotation. Please try again.");
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading RFQ Details...</div>;
    if (error) return <div className="min-h-screen flex items-center justify-center text-red-500 font-bold">{error}</div>;

    if (submitted) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <Card className="max-w-md w-full text-center p-8 space-y-4">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto text-green-600">
                        <CheckCircle className="w-8 h-8" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Quotation Submitted!</h2>
                    <p className="text-gray-500">
                        Thank you for your response. The purchasing team has been notified.
                    </p>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-extrabold text-gray-900">Request for Quotation</h1>
                    <p className="mt-2 text-gray-600">
                        Please provide your best rates for the following items.
                    </p>
                </div>

                <Card className="p-6">
                    <div className="mb-6 flex justify-between items-center bg-gray-50 p-4 rounded-lg">
                        <div>
                            <div className="text-sm font-medium text-gray-500">Requesting Organization</div>
                            <div className="text-lg font-bold text-gray-900">University Procurement</div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-medium text-gray-500">Reference</div>
                            <div className="text-lg font-bold text-gray-900">#{quotation?.request?.id?.slice(0,8)}</div>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="bg-white border rounded-lg overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item Description</th>
                                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Qty</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Price (INR)</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {items.map((item, idx) => (
                                        <tr key={item.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {item.materialName}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                                                {item.quantity}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right">
                                                <Input 
                                                    type="number" 
                                                    placeholder="0.00"
                                                    className="w-32 text-right ml-auto"
                                                    value={item.unitPrice}
                                                    onChange={(e) => handlePriceChange(idx, e.target.value)}
                                                    required
                                                />
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right font-bold">
                                                ₹{((parseFloat(item.unitPrice) || 0) * item.quantity).toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                    <tr className="bg-gray-50 font-bold">
                                        <td colSpan={3} className="px-6 py-4 text-right text-gray-900">Grand Total</td>
                                        <td className="px-6 py-4 text-right text-purple-700 text-lg">
                                            ₹{items.reduce((sum, item) => sum + ((parseFloat(item.unitPrice) || 0) * item.quantity), 0).toFixed(2)}
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <Button type="submit" size="lg" className="w-full sm:w-auto">
                                <Send className="w-4 h-4 mr-2" /> Submit Quotation
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
}
