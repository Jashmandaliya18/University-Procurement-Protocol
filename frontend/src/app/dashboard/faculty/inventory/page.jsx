"use client";

import React, { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Breadcrumb from '@/components/ui/Breadcrumb';
import api from '../../../../lib/api';

export default function InventoryViewPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInventory = async () => {
            try {
                const res = await api.get('/inventory');
                setInventory(res.data);
            } catch (err) {
                console.error("Failed to load inventory", err);
            } finally {
                setLoading(false);
            }
        };
        fetchInventory();
    }, []);

    const filtered = inventory.filter(item => 
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="p-8 max-w-7xl mx-auto">
             <Breadcrumb />
             <h1 className="text-3xl font-bold text-primary mb-6">Inventory Search</h1>
             
             <Card>
                 <div className="mb-6">
                     <Input 
                        placeholder="Search items..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                     />
                 </div>

                 <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                      <thead className="text-xs text-text-muted uppercase bg-surface border-b">
                          <tr>
                              <th className="px-4 py-3">Item Name</th>
                              <th className="px-4 py-3">Specification</th>
                              <th className="px-4 py-3">Available Stock</th>
                          </tr>
                      </thead>
                      <tbody>
                          {loading ? (
                              <tr><td colSpan="3" className="p-4 text-center">Loading inventory...</td></tr>
                          ) : filtered.length === 0 ? (
                              <tr><td colSpan="3" className="p-4 text-center">No items found.</td></tr>
                          ) : (
                              filtered.map((item) => (
                                  <tr key={item.id} className="bg-white border-b hover:bg-surface/50">
                                      <td className="px-4 py-3 font-medium text-text-primary">{item.name}</td>
                                      <td className="px-4 py-3 text-text-muted">{item.specification || item.spec || '-'}</td>
                                      <td className={`px-4 py-3 font-semibold ${item.quantity < 10 ? 'text-red-600' : 'text-green-600'}`}>
                                          {item.quantity}
                                      </td>
                                  </tr>
                              ))
                          )}
                      </tbody>
                  </table>
              </div>
             </Card>
        </div>
    );
}
