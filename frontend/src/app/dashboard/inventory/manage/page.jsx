'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import Breadcrumb from '@/components/ui/Breadcrumb';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { Package, Plus, Pencil, Trash2, Search, X } from 'lucide-react';

export default function ManageInventory() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    
    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        specification: '',
        details: '',
        quantity: 0
    });

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        try {
            const res = await api.get('/inventory');
            setItems(res.data);
        } catch (error) {
            console.error("Failed to fetch inventory", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        setQuery(e.target.value);
    };

    const filteredItems = items.filter(item => 
        item.name.toLowerCase().includes(query.toLowerCase()) || 
        (item.specification && item.specification.toLowerCase().includes(query.toLowerCase()))
    );

    // CRUD Operations
    const handleAddClick = () => {
        setEditingItem(null);
        setFormData({ name: '', specification: '', details: '', quantity: 0 });
        setIsModalOpen(true);
    };

    const handleEditClick = (item) => {
        setEditingItem(item);
        setFormData({ 
            name: item.name, 
            specification: item.specification || '', 
            details: item.details || '', 
            quantity: item.quantity 
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this item?')) return;
        try {
            await api.delete(`/inventory/${id}`);
            fetchItems();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to delete item");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingItem) {
                await api.put(`/inventory/${editingItem.id}`, formData);
            } else {
                await api.post('/inventory', formData);
            }
            setIsModalOpen(false);
            fetchItems();
        } catch (error) {
            alert(error.response?.data?.message || "Failed to save item");
        }
    };

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <Breadcrumb />
            
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
                        <Package className="w-8 h-8" />
                        Manage Inventory
                    </h1>
                    <p className="text-gray-500 mt-1">Add, update, or remove items from the laboratory inventory.</p>
                </div>
                <Button onClick={handleAddClick} className="flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Add New Item
                </Button>
            </div>

            {/* Search */}
            <Card className="p-4 mb-8 bg-white/50 backdrop-blur border border-primary/10">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input 
                        type="text" 
                        placeholder="Search items by name or specification..." 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/50"
                        value={query}
                        onChange={handleSearch}
                    />
                </div>
            </Card>

            {/* Table */}
            <Card className="overflow-hidden border-0 shadow-lg">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50/50 border-b border-gray-100">
                                <th className="p-4 font-semibold text-gray-600">Item Name</th>
                                <th className="p-4 font-semibold text-gray-600">Specification</th>
                                <th className="p-4 font-semibold text-gray-600">Quantity</th>
                                <th className="p-4 font-semibold text-gray-600 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" className="p-8 text-center text-gray-500">Loading inventory...</td></tr>
                            ) : filteredItems.length === 0 ? (
                                <tr><td colSpan="4" className="p-8 text-center text-gray-500">No items found.</td></tr>
                            ) : (
                                filteredItems.map((item) => (
                                    <tr key={item.id} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                                        <td className="p-4 font-medium text-gray-900">{item.name}</td>
                                        <td className="p-4 text-gray-600">{item.specification || '-'}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${item.quantity < 10 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                                                {item.quantity} Units
                                            </span>
                                        </td>
                                        <td className="p-4 text-right space-x-2">
                                            <button onClick={() => handleEditClick(item)} className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors">
                                                <Pencil className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(item.id)} className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900">
                                {editingItem ? 'Edit Item' : 'Add New Item'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                                <input 
                                    required 
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Specification</label>
                                    <input 
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
                                        value={formData.specification}
                                        onChange={e => setFormData({...formData, specification: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                                    <input 
                                        type="number"
                                        required 
                                        min="0"
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
                                        value={formData.quantity}
                                        onChange={e => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Details (Optional)</label>
                                <textarea 
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none"
                                    rows="3"
                                    value={formData.details}
                                    onChange={e => setFormData({...formData, details: e.target.value})}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit">
                                    {editingItem ? 'Save Changes' : 'Create Item'}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
