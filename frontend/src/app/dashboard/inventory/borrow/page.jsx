"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../../lib/api';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { User, Search, ArrowRight, RotateCcw, CheckCircle, Package } from 'lucide-react';

export default function StudentBorrow() {
  const [activeTab, setActiveTab] = useState('issue'); // 'issue' or 'return'
  
  // Issue State
  const [studentId, setStudentId] = useState('');
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryItems, setInventoryItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [issuing, setIssuing] = useState(false);

  // Return State
  const [borrowedItems, setBorrowedItems] = useState([]);
  const [loadingBorrowed, setLoadingBorrowed] = useState(false);

  // Load Inventory for Search
  useEffect(() => {
    if (activeTab === 'issue') {
        const fetchInventory = async () => {
            try {
                const res = await api.get('/inventory');
                setInventoryItems(res.data);
            } catch (err) {
                console.error("Failed to load inventory");
            }
        };
        fetchInventory();
    } else {
        fetchBorrowedItems();
    }
  }, [activeTab]);

  const fetchBorrowedItems = async () => {
      setLoadingBorrowed(true);
      try {
          const res = await api.get('/student/borrowed');
          setBorrowedItems(res.data);
      } catch (err) {
          console.error("Failed to fetch borrowed items");
      } finally {
          setLoadingBorrowed(false);
      }
  };

  const handleIssue = async () => {
      if (!studentId || !selectedItem || !quantity) return;
      setIssuing(true);
      try {
          await api.post('/student/borrow', {
              studentId,
              inventoryItemId: selectedItem.id,
              quantity: parseInt(quantity)
          });
          alert("Item issued successfully!");
          setStudentId('');
          setSelectedItem(null);
          setQuantity(1);
      } catch (err) {
          alert("Failed to issue item: " + (err.response?.data?.message || err.message));
      } finally {
          setIssuing(false);
      }
  };

  const handleReturn = async (borrowId) => {
      if (!confirm("Confirm return of this item?")) return;
      try {
          await api.put(`/student/return/${borrowId}`);
          // Refresh list
          fetchBorrowedItems();
      } catch (err) {
          alert("Failed to return item");
      }
  };

  // Filter inventory for Issue Tab
  const filteredInventory = inventoryItems.filter(i => 
    i.name.toLowerCase().includes(inventorySearch.toLowerCase()) ||
    i.specification?.toLowerCase().includes(inventorySearch.toLowerCase())
  ).slice(0, 5); // Limit suggestions

  return (
    <div className="min-h-screen bg-gray-50/50 p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <Breadcrumb items={[
            { label: 'Dashboard', href: '/dashboard/inventory' },
            { label: 'Student Borrow', href: '#' },
        ]} />

        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Lab Equipment Checkout</h1>
                <p className="text-gray-500">Manage student borrowing and returns.</p>
            </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 gap-8">
            <button 
                onClick={() => setActiveTab('issue')}
                className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'issue' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
                Issue Item
            </button>
            <button 
                 onClick={() => setActiveTab('return')}
                 className={`pb-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'return' ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
                Return Item
            </button>
        </div>

        {activeTab === 'issue' ? (
            <Card className="animate-in fade-in slide-in-from-left-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Left Col: Student & Item Selection */}
                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Student ID / Roll No</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input 
                                    className="pl-9"
                                    placeholder="e.g. 2023CSB1120" 
                                    value={studentId}
                                    onChange={(e) => setStudentId(e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Search Item</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <Input 
                                    className="pl-9"
                                    placeholder="Search inventory..." 
                                    value={inventorySearch}
                                    onChange={(e) => {
                                        setInventorySearch(e.target.value); 
                                        setSelectedItem(null); // Reset selection on search change
                                    }}
                                />
                            </div>
                            
                            {/* Search Results */}
                            {inventorySearch && !selectedItem && (
                                <div className="mt-2 bg-white border rounded-lg shadow-sm divide-y">
                                    {filteredInventory.length === 0 ? (
                                        <div className="p-3 text-sm text-gray-500 text-center">No items found</div>
                                    ) : (
                                        filteredInventory.map(item => (
                                            <div 
                                                key={item.id} 
                                                onClick={() => { setSelectedItem(item); setInventorySearch(item.name); }}
                                                className="p-3 hover:bg-blue-50 cursor-pointer flex justify-between items-center group"
                                            >
                                                <div>
                                                    <div className="font-medium text-sm text-gray-800">{item.name}</div>
                                                    <div className="text-xs text-text-muted">{item.specification}</div>
                                                </div>
                                                <div className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 group-hover:bg-white">
                                                    Qty: {item.quantity}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>

                        {selectedItem && (
                             <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-4 items-start">
                                 <Package className="w-8 h-8 text-blue-600 mt-1" />
                                 <div>
                                     <h4 className="font-bold text-blue-900">{selectedItem.name}</h4>
                                     <p className="text-sm text-blue-700">{selectedItem.specification}</p>
                                     <p className="text-xs text-blue-600 mt-1">Available Stock: {selectedItem.quantity}</p>
                                 </div>
                             </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                            <Input 
                                type="number" 
                                min="1" 
                                max={selectedItem?.quantity || 1}
                                value={quantity}
                                onChange={(e) => setQuantity(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Right Col: Summary & Action */}
                    <div className="bg-gray-50 rounded-2xl p-6 flex flex-col justify-between">
                        <div>
                            <h3 className="font-bold text-gray-900 mb-4">Checkout Summary</h3>
                            <div className="space-y-4 text-sm">
                                <div className="flex justify-between pb-2 border-b border-gray-200">
                                    <span className="text-gray-500">Borrower</span>
                                    <span className="font-medium text-gray-900">{studentId || '-'}</span>
                                </div>
                                <div className="flex justify-between pb-2 border-b border-gray-200">
                                    <span className="text-gray-500">Item</span>
                                    <span className="font-medium text-gray-900">{selectedItem?.name || '-'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">Quantity</span>
                                    <span className="font-medium text-gray-900">{quantity}</span>
                                </div>
                            </div>
                        </div>

                        <Button 
                            className="w-full mt-8" 
                            disabled={!studentId || !selectedItem || issuing}
                            onClick={handleIssue}
                        >
                            {issuing ? 'Processing...' : (
                                <>Confirm Issue <ArrowRight className="w-4 h-4 ml-2" /></>
                            )}
                        </Button>
                    </div>
                </div>
            </Card>
        ) : (
            <Card className="animate-in fade-in slide-in-from-right-4">
                 <h3 className="text-lg font-semibold mb-6">Active Loans</h3>
                 <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="px-6 py-3 font-semibold text-gray-700">Student ID</th>
                                <th className="px-6 py-3 font-semibold text-gray-700">Item</th>
                                <th className="px-6 py-3 font-semibold text-gray-700">Qty</th>
                                <th className="px-6 py-3 font-semibold text-gray-700">Borrowed At</th>
                                <th className="px-6 py-3 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {loadingBorrowed ? (
                                <tr><td colSpan="5" className="p-8 text-center">Loading...</td></tr>
                            ) : borrowedItems.length === 0 ? (
                                <tr><td colSpan="5" className="p-8 text-center text-gray-500">No active borrowed items.</td></tr>
                            ) : (
                                borrowedItems.map(item => (
                                    <tr key={item.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-mono text-sm font-medium">{item.studentId}</td>
                                        <td className="px-6 py-4">{item.inventoryItem?.name}</td>
                                        <td className="px-6 py-4">{item.quantity}</td>
                                        <td className="px-6 py-4 text-sm text-gray-500">
                                            {new Date(item.borrowedAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <Button 
                                                variant="outline" 
                                                size="sm"
                                                className="text-green-700 hover:text-green-800 hover:bg-green-50 border-green-200"
                                                onClick={() => handleReturn(item.id)}
                                            >
                                                <RotateCcw className="w-3 h-3 mr-1" /> Mark Returned
                                            </Button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                 </div>
            </Card>
        )}
      </div>
    </div>
  );
}
