"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '../../../../lib/api';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Breadcrumb from '@/components/ui/Breadcrumb';

export default function RequestMaterialPage() {
  const router = useRouter();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedCourse, setSelectedCourse] = useState('');
  
  // Array of items
  const [items, setItems] = useState([
    { name: '', specification: '', details: '', quantity: 1 }
  ]);

  // Fetch courses (Need a new endpoint or mock for now, assuming /api/courses exists or we hardcode)
  // Fetch courses
  useEffect(() => {
     const fetchCourses = async () => {
         try {
             // We added /api/requests/courses
             const res = await api.get('/requests/courses');
             setCourses(res.data);
         } catch(err) {
             console.error("Failed to fetch courses");
         } finally {
             setLoading(false);
         }
     }
     fetchCourses();
  }, []);

  const handleItemChange = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const addItem = () => {
    setItems([...items, { name: '', specification: '', details: '', quantity: 1 }]);
  };

  const removeItem = (index) => {
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
          courseId: selectedCourse,
          items: items.map(i => ({
              name: i.name,
              specification: i.specification,
              details: i.details,
              quantity: parseInt(i.quantity)
          }))
      };

      await api.post('/requests', payload);
      router.push('/dashboard/faculty/history');
    } catch (err) {
      alert("Failed to submit request.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <Breadcrumb />
      <h1 className="text-3xl font-bold text-primary mb-6">Material Requisition</h1>
      
      {step === 1 && (
        <Card>
          <h2 className="text-xl font-semibold mb-4">Step 1: Select Course</h2>
          <div className="space-y-4">
             <label className="block text-sm font-medium">Course</label>
             <select 
                className="w-full border rounded-[6px] p-2 bg-white"
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
             >
                 <option value="">-- Select a Course --</option>
                 {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
             </select>
             <div className="flex justify-end mt-4">
                 <Button onClick={() => setStep(2)} disabled={!selectedCourse}>Next: Add Items</Button>
             </div>
          </div>
        </Card>
      )}

      {step === 2 && (
        <div>
           <Card className="mb-6">
               <div className="flex justify-between items-center mb-4">
                   <h2 className="text-xl font-semibold">Step 2: Add Materials</h2>
                   <div className='text-sm text-text-muted'>Course: {selectedCourse}</div>
               </div>
               
               <div className="space-y-6">
                   {items.map((item, index) => (
                       <div key={index} className="p-4 border rounded-[6px] bg-surface relative">
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                               <Input label="Material Name" placeholder="e.g. Thermocol" value={item.name} onChange={(e) => handleItemChange(index, 'name', e.target.value)} />
                               <Input label="Specification" placeholder="e.g. 8x8x8 inches" value={item.specification} onChange={(e) => handleItemChange(index, 'specification', e.target.value)} />
                           </div>
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                               <Input label="Details/Brand" placeholder="Specific brand or requests" value={item.details} onChange={(e) => handleItemChange(index, 'details', e.target.value)} />
                               <Input type="number" label="Quantity" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} />
                           </div>
                           {items.length > 1 && (
                               <button 
                                onClick={() => removeItem(index)}
                                className="absolute top-2 right-2 text-red-500 hover:text-red-700 text-sm font-medium"
                               >
                                   Remove
                               </button>
                           )}
                       </div>
                   ))}
               </div>

               <div className="mt-4 flex gap-4">
                   <Button variant="outline" onClick={addItem}>+ Add Another Item</Button>
               </div>
           </Card>

           <div className="flex justify-between">
               <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
               <Button onClick={() => setStep(3)}>Next: Review & Submit</Button>
           </div>
        </div>
      )}

      {step === 3 && (
          <Card>
              <h2 className="text-xl font-semibold mb-6">Step 3: Review Requisition</h2>
              
              <div className="overflow-x-auto mb-8">
                  <table className="w-full text-sm text-left">
                      <thead className="text-xs text-text-muted uppercase bg-surface border-b">
                          <tr>
                              <th className="px-4 py-3">Sr No.</th>
                              <th className="px-4 py-3">Item Name</th>
                              <th className="px-4 py-3">Specification</th>
                              <th className="px-4 py-3">Details</th>
                              <th className="px-4 py-3">Qty</th>
                          </tr>
                      </thead>
                      <tbody>
                          {items.map((item, index) => (
                              <tr key={index} className="bg-white border-b hover:bg-surface/50">
                                  <td className="px-4 py-3">{index + 1}</td>
                                  <td className="px-4 py-3 font-medium text-text-primary">{item.name}</td>
                                  <td className="px-4 py-3 text-text-muted">{item.specification}</td>
                                  <td className="px-4 py-3 text-text-muted">{item.details || '-'}</td>
                                  <td className="px-4 py-3">{item.quantity}</td>
                              </tr>
                          ))}
                      </tbody>
                  </table>
              </div>

              <div className="flex justify-between items-center">
                  <Button variant="ghost" onClick={() => setStep(2)}>Back to Edit</Button>
                  <Button onClick={handleSubmit} disabled={submitting}>
                      {submitting ? 'Submitting...' : 'Send Request to Inventory'}
                  </Button>
              </div>
          </Card>
      )}
    </div>
  );
}
