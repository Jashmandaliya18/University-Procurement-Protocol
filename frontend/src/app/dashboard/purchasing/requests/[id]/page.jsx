"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../../lib/api';
import { ArrowLeft, User, Calendar, CheckSquare, Mail, AlertTriangle, Plus, Search } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Modal from '@/components/ui/Modal';

export default function RequestDetailsRFQ() {
    const { id } = useParams();
    const router = useRouter();
    const [request, setRequest] = useState(null);
    const [matchingSuppliers, setMatchingSuppliers] = useState([]);
    const [selectedSuppliers, setSelectedSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // Manual Supplier Selection States
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [allSuppliers, setAllSuppliers] = useState([]);
    const [supplierSearch, setSupplierSearch] = useState('');
    const [loadingSuppliers, setLoadingSuppliers] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Returns: [Quotations (unused here?), RequestDetails, Suppliers]
                const [quotationsRes, requestRes, suppliersRes] = await Promise.all([
                    api.get(`/purchasing/requests/${id}/quotations`).catch(() => ({ data: [] })), 
                    api.get(`/requests/${id}`),
                    api.get(`/purchasing/requests/${id}/suppliers`)
                ]);
                
                setRequest(requestRes.data);
                setMatchingSuppliers(Array.isArray(suppliersRes.data) ? suppliersRes.data : []);
            } catch (err) {
                console.error("Failed to load data", err);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchData();
    }, [id]);

    const toggleSupplier = (supplierId) => {
        if (selectedSuppliers.includes(supplierId)) {
            setSelectedSuppliers(selectedSuppliers.filter(s => s !== supplierId));
        } else {
            setSelectedSuppliers([...selectedSuppliers, supplierId]);
        }
    };

    const handleOpenManualAdd = async () => {
        setIsModalOpen(true);
        if (allSuppliers.length === 0) {
            setLoadingSuppliers(true);
            try {
                const res = await api.get('/purchasing/suppliers');
                setAllSuppliers(res.data);
            } catch (err) {
                console.error("Failed to fetch all suppliers", err);
            } finally {
                setLoadingSuppliers(false);
            }
        }
    };

    const handleAddManualSupplier = (supplier) => {
        // Check if already in matching list
        if (!matchingSuppliers.find(s => s.id === supplier.id)) {
            setMatchingSuppliers([...matchingSuppliers, { ...supplier, matchPercentage: 0, isManual: true }]);
        }
        // Auto-select
        if (!selectedSuppliers.includes(supplier.id)) {
            setSelectedSuppliers(prev => [...prev, supplier.id]);
        }
        setIsModalOpen(false);
    };

    const handleSendRFQ = async () => {
        if (selectedSuppliers.length === 0) return alert("Select at least one supplier.");
        
        // Create quotations for selected suppliers
        try {
            await Promise.all(selectedSuppliers.map(supplierId => 
                api.post('/purchasing/quotations', {
                    requestId: id,
                    supplierId,
                    totalAmount: 0, // Initial placeholder
                    items: [] // Initial empty, will simply create the record
                })
            ));
            
            alert(`RFQs sent to ${selectedSuppliers.length} suppliers!`);
            // Redirect to CST/Comparison page or Refresh
            router.push(`/dashboard/purchasing/quotations/${id}`); // Assuming we have a page to view quotations/CST for a request
        } catch (err) {
            alert("Failed to create quotations");
        }
    };

    const filteredAllSuppliers = allSuppliers.filter(s => 
        s.name.toLowerCase().includes(supplierSearch.toLowerCase()) || 
        s.email?.toLowerCase().includes(supplierSearch.toLowerCase())
    );

    if (loading) return <div className="p-8">Loading...</div>;
    if (!request) return <div className="p-8">Request not found</div>;

    return (
        <div className="min-h-screen bg-gray-50/50 p-8">
             <div className="max-w-5xl mx-auto space-y-6">
                 <Breadcrumb items={[
                    { label: 'Dashboard', href: '/dashboard/purchasing' },
                    { label: 'Requests', href: '/dashboard/purchasing/requests' },
                    { label: 'RFQ Generation', href: '#' },
                ]} />

                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Request #{request?.id ? request.id.slice(0, 8) : 'Unknown'}</h1>
                        <p className="text-gray-500">Generate RFQs for {request?.course?.name || "Internal Request"}</p>
                    </div>
                </div>

                {/* Items List */}
                <Card title="Requested Materials">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 border-b">
                                <tr>
                                    <th className="p-3 font-medium text-gray-500">Material</th>
                                    <th className="p-3 font-medium text-gray-500">Qty</th>
                                    <th className="p-3 font-medium text-gray-500">Est. Cost</th>
                                    <th className="p-3 font-medium text-gray-500">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {request?.items?.map(item => (
                                    <tr key={item.id}>
                                        <td className="p-3 font-medium">{item.name}</td>
                                        <td className="p-3">{item.quantity}</td>
                                        <td className="p-3">₹{item.estimatedCost}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                item.status === 'TO_PURCHASE' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'
                                            }`}>
                                                {item.status ? item.status.replace(/_/g, ' ') : 'PENDING'}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>

                {/* Smart Match */}
                <Card>
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                 Smart Supplier Matching
                            </h2>
                            <p className="text-gray-500 text-sm">Select suppliers to send RFQs to. Top matches based on catalog.</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={handleOpenManualAdd}>
                            <Plus className="w-4 h-4 mr-2" /> Add Manually
                        </Button>
                    </div>

                    <div className="space-y-3">
                        {matchingSuppliers.map(supplier => (
                            <div key={supplier.id} 
                                 className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${
                                     selectedSuppliers.includes(supplier.id) ? 'bg-purple-50 border-purple-300 ring-1 ring-purple-300' : 'bg-white hover:bg-gray-50'
                                 }`}
                                 onClick={() => toggleSupplier(supplier.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className={`w-5 h-5 rounded border flex items-center justify-center ${
                                        selectedSuppliers.includes(supplier.id) ? 'bg-purple-600 border-purple-600 text-white' : 'border-gray-300'
                                    }`}>
                                        {selectedSuppliers.includes(supplier.id) && <CheckSquare className="w-3 h-3" />}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 flex items-center gap-2">
                                            {supplier.name}
                                            {supplier.isManual && <span className="bg-gray-100 text-gray-500 text-[10px] px-1.5 py-0.5 rounded border">MANUAL</span>}
                                        </h3>
                                        <p className="text-xs text-gray-500">{supplier.email} • {supplier.phone}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                     <div className={`text-sm font-semibold ${supplier.isManual ? 'text-gray-500' : 'text-green-600'}`}>
                                         {supplier.isManual ? 'Manual Selection' : `${supplier.matchPercentage?.toFixed(0)}% Match`}
                                     </div>
                                     <div className="text-xs text-gray-400">
                                         {supplier.isManual ? 'Added by you' : `${supplier.matchCount} items supported`}
                                     </div>
                                </div>
                            </div>
                        ))}

                        {matchingSuppliers.length === 0 && (
                            <div className="text-center py-6 text-gray-500">
                                <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-amber-400" />
                                No exact catalog matches found. Manually add a supplier?
                            </div>
                        )}
                    </div>

                    <div className="mt-8 pt-6 border-t flex justify-end">
                        <Button size="lg" onClick={handleSendRFQ} disabled={selectedSuppliers.length === 0}>
                            <Mail className="w-4 h-4 mr-2" /> Send RFQ to Selected ({selectedSuppliers.length})
                        </Button>
                    </div>
                </Card>
             </div>

             {/* Manual Add Modal */}
             <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Add Supplier Manually">
                 <div className="space-y-4">
                     <div className="relative">
                         <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                         <input 
                             type="text" 
                             placeholder="Search all suppliers..." 
                             className="w-full pl-9 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 outline-none"
                             value={supplierSearch}
                             onChange={(e) => setSupplierSearch(e.target.value)}
                         />
                     </div>

                     {loadingSuppliers ? (
                         <div className="text-center py-8 text-gray-500">Loading suppliers...</div>
                     ) : (
                         <div className="space-y-2 max-h-[300px] overflow-y-auto">
                             {filteredAllSuppliers.map(supplier => {
                                 const isAlreadyAdded = matchingSuppliers.find(ms => ms.id === supplier.id);
                                 return (
                                     <div key={supplier.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg border">
                                         <div>
                                             <h4 className="font-semibold text-gray-900">{supplier.name}</h4>
                                             <p className="text-xs text-gray-500">{supplier.email}</p>
                                         </div>
                                         <Button 
                                             size="sm" 
                                             variant={isAlreadyAdded ? "secondary" : "outline"}
                                             disabled={isAlreadyAdded}
                                             onClick={() => handleAddManualSupplier(supplier)}
                                         >
                                             {isAlreadyAdded ? "Added" : "Add"}
                                         </Button>
                                     </div>
                                 );
                             })}
                             {filteredAllSuppliers.length === 0 && (
                                 <div className="text-center py-4 text-gray-400">No suppliers found</div>
                             )}
                         </div>
                     )}
                 </div>
             </Modal>
        </div>
    );
}
