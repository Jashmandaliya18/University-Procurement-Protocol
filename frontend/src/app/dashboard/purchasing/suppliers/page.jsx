"use client";

import React, { useEffect, useState } from 'react';
import api from '../../../../lib/api';
import { Plus, Search, Truck, Package, MapPin, Phone, Mail, ChevronDown, ChevronUp } from 'lucide-react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Breadcrumb from '@/components/ui/Breadcrumb';

export default function ManageSuppliers() {
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [expandedSupplier, setExpandedSupplier] = useState(null);

    // Form State for New Supplier
    const [newSupplier, setNewSupplier] = useState({ name: '', email: '', phone: '', address: '' });

    // Form State for New Material
    const [newMaterial, setNewMaterial] = useState({ materialName: '', unitPrice: '' });

    const fetchSuppliers = async () => {
        try {
            const res = await api.get('/purchasing/suppliers');
            setSuppliers(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const handleAddSupplier = async (e) => {
        e.preventDefault();
        try {
            if (newSupplier.id) {
                // Edit Mode
                await api.put(`/purchasing/suppliers/${newSupplier.id}`, newSupplier);
            } else {
                // Create Mode
                await api.post('/purchasing/suppliers', newSupplier);
            }
            setShowAddModal(false);
            setNewSupplier({ name: '', email: '', phone: '', address: '' });
            fetchSuppliers();
        } catch (err) {
            alert("Failed to save supplier");
        }
    };

    const handleDeleteSupplier = async (id) => {
        if (!confirm("Are you sure? This will remove the supplier and all catalogs.")) return;
        try {
            await api.delete(`/purchasing/suppliers/${id}`);
            fetchSuppliers();
        } catch (err) {
            alert("Failed to delete supplier");
        }
    };

    const handleAddMaterial = async (supplierId) => {
        try {
            await api.post(`/purchasing/suppliers/${supplierId}/materials`, {
                materialName: newMaterial.materialName,
                unitPrice: parseFloat(newMaterial.unitPrice)
            });
            setNewMaterial({ materialName: '', unitPrice: '' });
            fetchSuppliers(); // Refresh to show new material
        } catch (err) {
            alert("Failed to add material");
        }
    };

    return (
        <div className="min-h-screen bg-gray-50/50 p-8">
             <div className="max-w-6xl mx-auto space-y-6">
                <Breadcrumb items={[
                    { label: 'Dashboard', href: '/dashboard/purchasing' },
                    { label: 'Suppliers', href: '#' },
                ]} />

                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">Manage Suppliers</h1>
                        <p className="text-gray-500">Registry of authorized vendors and their catalogs.</p>
                    </div>
                    <Button onClick={() => setShowAddModal(true)}>
                        <Plus className="w-4 h-4 mr-2" /> Add Supplier
                    </Button>
                </div>

                <div className="grid gap-6">
                    {loading ? <p>Loading...</p> : suppliers.map(supplier => (
                        <Card key={supplier.id} className="transition-all hover:shadow-md">
                            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                                <div className="flex items-start gap-4">
                                    <div className="bg-blue-50 p-3 rounded-lg">
                                        <Truck className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-800">{supplier.name}</h3>
                                        <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                                            <span className="flex items-center gap-1"><Mail className="w-3 h-3" /> {supplier.email}</span>
                                            {supplier.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {supplier.phone}</span>}
                                            {supplier.address && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {supplier.address}</span>}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                     <div className="flex gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => {
                                            setNewSupplier(supplier);
                                            setShowAddModal(true);
                                        }}>Edit</Button>
                                        <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600" onClick={() => handleDeleteSupplier(supplier.id)}>Delete</Button>
                                     </div>
                                    <div className="text-right hidden md:block">
                                        <div className="text-2xl font-bold text-gray-900">{supplier.materials?.length || 0}</div>
                                        <div className="text-xs text-gray-500">Products Supplied</div>
                                    </div>
                                    <button 
                                        onClick={() => setExpandedSupplier(expandedSupplier === supplier.id ? null : supplier.id)}
                                        className="p-2 hover:bg-gray-100 rounded-full"
                                    >
                                        {expandedSupplier === supplier.id ? <ChevronUp /> : <ChevronDown />}
                                    </button>
                                </div>
                            </div>

                            {/* Materials Dropdown */}
                            {expandedSupplier === supplier.id && (
                                <div className="mt-6 pt-6 border-t animate-in fade-in slide-in-from-top-2 duration-200">
                                    <h4 className="font-semibold mb-4 flex items-center gap-2">
                                        <Package className="w-4 h-4 text-gray-500" /> Supplied Materials
                                    </h4>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mb-6">
                                        {supplier.materials?.map(mat => (
                                            <div key={mat.id} className="bg-gray-50 p-3 rounded-lg flex justify-between items-center border hover:border-blue-200 transition-colors">
                                                <span className="font-medium text-gray-700">{mat.materialName}</span>
                                                <span className="text-sm bg-white px-2 py-1 rounded border text-gray-600">
                                                    ₹{mat.unitPrice?.toFixed(2)}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="bg-gray-50 p-4 rounded-xl border border-dashed border-gray-300">
                                        <p className="text-sm font-medium text-gray-600 mb-3">Add New Material</p>
                                        <div className="flex gap-2">
                                            <Input 
                                                placeholder="Material Name" 
                                                className="flex-1"
                                                value={newMaterial.materialName}
                                                onChange={e => setNewMaterial({...newMaterial, materialName: e.target.value})}
                                            />
                                            <Button size="sm" onClick={() => handleAddMaterial(supplier.id)}>Add</Button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </Card>
                    ))}
                </div>
             </div>

             {/* Add/Edit Supplier Modal */}
             {showAddModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl animate-in fade-in zoom-in duration-200">
                        <h2 className="text-2xl font-bold mb-6">{newSupplier.id ? 'Edit Supplier' : 'Register New Supplier'}</h2>
                        <form onSubmit={handleAddSupplier} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                                <Input required value={newSupplier.name} onChange={e => setNewSupplier({...newSupplier, name: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                <Input type="email" required value={newSupplier.email} onChange={e => setNewSupplier({...newSupplier, email: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                <Input value={newSupplier.phone} onChange={e => setNewSupplier({...newSupplier, phone: e.target.value})} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <Input value={newSupplier.address} onChange={e => setNewSupplier({...newSupplier, address: e.target.value})} />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <Button type="button" variant="ghost" onClick={() => setShowAddModal(false)} className="flex-1">Cancel</Button>
                                <Button type="submit" className="flex-1">Register Supplier</Button>
                            </div>
                        </form>
                    </div>
                </div>
             )}
        </div>
    );
}
