"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../../lib/api';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { Plus, Trash2, Send, ShoppingCart, DollarSign } from 'lucide-react';

export default function InternalRequest() {
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [currentItem, setCurrentItem] = useState({ name: '', specification: '', details: '', quantity: 1, estimatedCost: '' });
  const [submitting, setSubmitting] = useState(false);

  const addItem = () => {
    if (!currentItem.name || !currentItem.quantity) return;
    setItems([...items, { ...currentItem, id: Date.now() }]);
    setCurrentItem({ name: '', specification: '', details: '', quantity: 1, estimatedCost: '' });
  };

  const removeItem = (id) => {
    setItems(items.filter(i => i.id !== id));
  };

  const handleSubmit = async () => {
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      // Internal requests strictly don't have a courseId.
      // Backend handles nullable courseId.
      await api.post('/requests', { 
         courseId: null, 
         items: items 
      });
      alert('Stock request submitted successfully!');
      router.push('/dashboard/inventory');
    } catch (err) {
      console.error(err);
      alert('Failed to submit request: ' + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumb items={[
            { label: 'Dashboard', href: '/dashboard/inventory' },
            { label: 'Internal Request', href: '#' },
        ]} />

        <div>
            <h1 className="text-3xl font-bold text-gray-900">Request Stock</h1>
            <p className="text-gray-500">Create a purchase requisition for inventory replenishment.</p>
        </div>

        <Card>
            <h3 className="text-lg font-semibold mb-4 text-gray-800 flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-blue-600" /> Add Items to Requisition
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <Input 
                    placeholder="Item Name" 
                    value={currentItem.name} 
                    onChange={(e) => setCurrentItem({...currentItem, name: e.target.value})} 
                />
                <Input 
                    placeholder="Specification (Optional)" 
                    value={currentItem.specification} 
                    onChange={(e) => setCurrentItem({...currentItem, specification: e.target.value})} 
                />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                 <div className="md:col-span-2">
                    <Input 
                        placeholder="Details / Justification" 
                        value={currentItem.details} 
                        onChange={(e) => setCurrentItem({...currentItem, details: e.target.value})} 
                    />
                 </div>
                 <Input 
                    type="number" 
                    placeholder="Quantity" 
                    min="1"
                    value={currentItem.quantity} 
                    onChange={(e) => setCurrentItem({...currentItem, quantity: e.target.value})} 
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Unit Cost (₹)</label>
                     <div className="relative">
                         <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                         <Input 
                            type="number" 
                            placeholder="0.00" 
                            className="pl-9"
                            value={currentItem.estimatedCost} 
                            onChange={(e) => setCurrentItem({...currentItem, estimatedCost: e.target.value})} 
                        />
                     </div>
                </div>
                <div className="md:col-span-2 flex items-end">
                    <Button 
                        onClick={addItem} 
                        disabled={!currentItem.name}
                        className="w-full bg-gray-900 hover:bg-gray-800"
                    >
                        <Plus className="w-4 h-4 mr-2" /> Add Item
                    </Button>
                </div>
            </div>

            {/* Items List */}
            {items.length > 0 && (
                <div className="mt-8 border rounded-xl overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3 text-sm font-semibold text-gray-700">Item</th>
                                <th className="px-6 py-3 text-sm font-semibold text-gray-700">Spec</th>
                                <th className="px-6 py-3 text-sm font-semibold text-gray-700">Qty</th>
                                <th className="px-6 py-3 text-sm font-semibold text-gray-700">Est. Cost</th>
                                <th className="px-6 py-3"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {items.map(item => (
                                <tr key={item.id} className="bg-white">
                                    <td className="px-6 py-3 font-medium">{item.name}</td>
                                    <td className="px-6 py-3 text-gray-600 text-sm">{item.specification || '-'}</td>
                                    <td className="px-6 py-3">{item.quantity}</td>
                                    <td className="px-6 py-3 text-gray-600">
                                        {item.estimatedCost ? `₹${item.estimatedCost}` : '-'}
                                    </td>
                                    <td className="px-6 py-3 text-right">
                                        <button onClick={() => removeItem(item.id)} className="text-red-500 hover:text-red-700">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <div className="mt-6 flex justify-end">
                <Button 
                    onClick={handleSubmit} 
                    disabled={items.length === 0 || submitting}
                    className="min-w-[200px]"
                >
                    {submitting ? 'Submitting...' : (
                        <>Submit Requisition <Send className="w-4 h-4 ml-2" /></>
                    )}
                </Button>
            </div>
        </Card>
      </div>
    </div>
  );
}
