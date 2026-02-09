"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '../../../../../lib/api';
import { ArrowLeft, FileText, Download, Trophy, Filter, Split, CheckSquare, AlertCircle } from 'lucide-react';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Breadcrumb from '@/components/ui/Breadcrumb';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function ComparisonMatrix() {
    const { id } = useParams(); 
    const router = useRouter();
    const [quotations, setQuotations] = useState([]);
    const [request, setRequest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showTop3Only, setShowTop3Only] = useState(false);
    
    // For Split Orders: Map itemIndex -> quotationId
    const [itemSelections, setItemSelections] = useState({});

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [qRes, rRes] = await Promise.all([
                    api.get(`/purchasing/requests/${id}/quotations`),
                    api.get(`/requests/${id}`)
                ]);
                setQuotations(qRes.data);
                setRequest(rRes.data);
            } catch (err) {
                console.error("Failed to load data", err);
            } finally {
                setLoading(false);
            }
        };
        if (id) fetchData();
    }, [id]);

    const handlePriceChange = (quotationIndex, itemIndex, price) => {
        const newQuotations = [...quotations];
        if (!newQuotations[quotationIndex].items[itemIndex]) {
             newQuotations[quotationIndex].items[itemIndex] = {
                 materialName: request.items[itemIndex].name,
                 quantity: request.items[itemIndex].quantity,
                 unitPrice: 0,
                 totalAmount: 0
             };
        }
        newQuotations[quotationIndex].items[itemIndex].unitPrice = parseFloat(price) || 0;
        newQuotations[quotationIndex].items[itemIndex].totalAmount = 
            (parseFloat(price) || 0) * request.items[itemIndex].quantity;
        
        newQuotations[quotationIndex].totalAmount = newQuotations[quotationIndex].items.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
        
        setQuotations(newQuotations);
    };

    // Sorting Logic
    const sortedQuotations = [...quotations].sort((a, b) => {
         // Sort by Total Amount (treating 0/undefined as Infinity for sorting)
         const amountA = a.totalAmount > 0 ? a.totalAmount : Infinity;
         const amountB = b.totalAmount > 0 ? b.totalAmount : Infinity;
         return amountA - amountB;
    });

    const visibleQuotations = showTop3Only ? sortedQuotations.slice(0, 3) : quotations;
    const cheapestId = sortedQuotations[0]?.id;

    // Item-wise Lowest Logic
    const getBestVendorForItem = (itemIdx) => {
        let bestQ = null;
        let minPrice = Infinity;
        quotations.forEach(q => {
            const price = q.items[itemIdx]?.totalAmount || Infinity;
            if (price > 0 && price < minPrice) {
                minPrice = price;
                bestQ = q.id;
            }
        });
        return bestQ;
    };

    const handleSplitSelection = (itemIdx, quotationId) => {
        setItemSelections(prev => ({
            ...prev,
            [itemIdx]: quotationId
        }));
    };

    // Justification & Approval
    const [isJustifyOpen, setIsJustifyOpen] = useState(false);
    const [justification, setJustification] = useState('');
    const [pendingSelection, setPendingSelection] = useState(null);

    const handleSelectAttempt = (quotation) => {
        // Check if this is the cheapest
        const isL1 = cheapestId === quotation.id;
        
        if (isL1) {
            handleConfirmSelection('single', quotation.id);
        } else {
            setPendingSelection(quotation.id);
            setJustification('');
            setIsJustifyOpen(true);
        }
    };

    const confirmJustifiedSelection = () => {
        if (!justification.trim()) return alert("Justification is mandatory for non-L1 selection.");
        handleConfirmSelection('single', pendingSelection, justification);
        setIsJustifyOpen(false);
    };

    const handleConfirmSelection = async (type, payload, justif = null) => {
        if(!confirm(`Confirm ${type} Selection? This will finalize the order.`)) return;
        
        try {
            if (type === 'single') {
                await api.post(`/purchasing/quotations/${payload}/select`, {
                    justification: justif
                });
            } else {
                 // Split logic (mocked)
                 await api.post(`/purchasing/quotations/${quotations[0].id}/select`); 
            }

            alert("Selection Confirmed & Order Email Sent!");
            router.push('/dashboard/purchasing');
        } catch (err) {
            alert("Failed to confirm selection");
            console.error(err);
        }
    };

    const exportApprovalPDF = () => {
        const doc = new jsPDF();
        
        // Header
        doc.setFontSize(20);
        doc.text("Approval Note", 105, 20, { align: 'center' });
        
        doc.setFontSize(10);
        doc.text(`Request Ref: #${request.id.slice(0, 8)}`, 14, 30);
        doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 35);

        doc.setFontSize(12);
        doc.text("Subject: Approval for Procurement of Materials", 14, 45);

        // Body
        doc.setFontSize(10);
        const bodyText = `
        We have received quotations from ${quotations.length} suppliers for the required materials. 
        The comparative statement (CST) for the Top ${Math.min(3, visibleQuotations.length)} bidders is attached below.
        
        Recommendation:
        The lowest bidder (L1) is ${visibleQuotations.find(q => q.id === cheapestId)?.supplier?.name || "N/A"}.
        `;
        doc.text(doc.splitTextToSize(bodyText, 180), 14, 55);

        // Table
        const headers = ["Item", "Qty", ...visibleQuotations.slice(0, 3).map(q => q.supplier.name)];
        const rows = request.items.map((item, idx) => [
            item.name,
            item.quantity,
            ...visibleQuotations.slice(0, 3).map(q => {
                 const amt = q.items[idx]?.totalAmount;
                 return amt ? `Rs. ${amt}` : '-';
            })
        ]);
        rows.push(["TOTAL", "", ...visibleQuotations.slice(0, 3).map(q => `Rs. ${q.totalAmount}`)]);

        autoTable(doc, {
            head: [headers],
            body: rows,
            startY: 80,
            theme: 'grid',
            headStyles: { fillColor: [88, 28, 135] }
        });

        // Signatures
        const finalY = doc.lastAutoTable.finalY + 30;
        doc.text("Prepared By", 14, finalY);
        doc.text("(Purchasing Manager)", 14, finalY + 10);

        doc.text("Approved By", 150, finalY);
        doc.text("(Director)", 150, finalY + 10);

        doc.save(`Approval_Note_${request.id.slice(0,8)}.pdf`);
    };

    if (loading) return <div className="p-8">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50/50 p-8">
             <div className="max-w-[1600px] mx-auto space-y-6">
                 <Breadcrumb items={[
                    { label: 'Requests', href: '/dashboard/purchasing/requests' },
                    { label: 'CST Matrix', href: '#' },
                ]} />

                <div className="flex justify-between items-end">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Comparative Statement</h1>
                        <p className="text-gray-500">
                             Request #{request.id.slice(0,8)} • {request.items.length} Items • {quotations.length} Suppliers
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => setShowTop3Only(!showTop3Only)}>
                            <Filter className="w-4 h-4 mr-2" /> {showTop3Only ? "Show All" : "Show Top 3 Only"}
                        </Button>
                        <Button onClick={exportApprovalPDF} className="bg-purple-600 hover:bg-purple-700">
                            <FileText className="w-4 h-4 mr-2" /> Download Approval Note
                        </Button>
                    </div>
                </div>

                <div className="overflow-x-auto pb-4">
                    <Card className="min-w-max">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr>
                                    <th className="p-4 border-b-2 bg-gray-50 sticky left-0 z-10 w-64 shadow-sm">Item Details</th>
                                    <th className="p-4 border-b-2 bg-gray-50 w-24 text-center">Qty</th>
                                    {visibleQuotations.map((q) => (
                                        <th key={q.id} className={`p-4 border-b-2 bg-gray-50 min-w-[220px] ${cheapestId === q.id ? 'border-green-500 bg-green-50/30' : 'border-gray-100'}`}>
                                            <div className="font-bold text-gray-900 truncate w-48" title={q.supplier.name}>{q.supplier.name}</div>
                                            <div className="text-xs text-gray-500">{q.supplier.email}</div>
                                            
                                            <div className="mt-2 flex gap-2">
                                                <Button size="xs" variant="outline" onClick={() => {
                                                    const link = `${window.location.origin}/portal/rfq/${q.token}`;
                                                    navigator.clipboard.writeText(link);
                                                    alert("Link Copied: " + link);
                                                }}>
                                                    Copy Link
                                                </Button>
                                                {q.status === 'SUBMITTED' && <span className="text-xs text-green-600 font-bold self-center">Submitted</span>}
                                                {q.status === 'PENDING' && <span className="text-xs text-amber-500 self-center">Pending</span>}
                                            </div>

                                            {cheapestId === q.id && (
                                                <div className="mt-1 text-xs font-bold text-green-600 flex items-center gap-1">
                                                    <Trophy className="w-3 h-3" /> Lowest Total
                                                </div>
                                            )}
                                        </th>
                                    ))}
                                    <th className="p-4 border-b-2 bg-purple-50 min-w-[200px] text-purple-900 font-bold">
                                        Split Selection
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {request.items.map((item, itemIdx) => {
                                    const bestForThisItem = getBestVendorForItem(itemIdx);
                                    return (
                                    <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="p-4 sticky left-0 bg-white shadow-[1px_0_5px_-2px_rgba(0,0,0,0.1)]">
                                            <div className="font-medium text-gray-900">{item.name}</div>
                                        </td>
                                        <td className="p-4 text-center font-medium bg-gray-50/30">{item.quantity}</td>
                                        {visibleQuotations.map((q, qIdx) => {
                                            const finalItem = q.items[itemIdx] || { unitPrice: 0, totalAmount: 0 };
                                            const isCheapestForItem = bestForThisItem === q.id;
                                            return (
                                                <td key={q.id} className={`p-4 ${isCheapestForItem ? 'bg-green-50/20' : ''}`}>
                                                    <div className="flex flex-col gap-1">
                                                        <div className="flex items-center justify-end gap-1 font-medium text-gray-900">
                                                            <span className="text-gray-400 text-sm">₹</span>
                                                            {finalItem.unitPrice?.toLocaleString() || '0'}
                                                        </div>
                                                        <div className="text-right text-xs text-gray-500">
                                                            Tot: ₹{finalItem.totalAmount?.toLocaleString()}
                                                        </div>
                                                    </div>
                                                </td>
                                            );
                                        })}
                                        {/* Split Selection Column */}
                                        <td className="p-4 bg-purple-50/30 border-l border-purple-100">
                                            <select 
                                                className="w-full text-sm border-gray-300 rounded-lg p-2 bg-white"
                                                value={itemSelections[itemIdx] || ''}
                                                onChange={(e) => handleSplitSelection(itemIdx, e.target.value)}
                                            >
                                                <option value="">Select Vendor...</option>
                                                {visibleQuotations.map(q => (
                                                    <option key={q.id} value={q.id}>
                                                        {q.supplier.name} (₹{q.items[itemIdx]?.totalAmount || 0})
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                    </tr>
                                    );
                                })}
                                {/* Totals Row */}
                                <tr className="bg-gray-50 font-bold border-t-2 border-gray-200">
                                    <td className="p-4 sticky left-0 bg-gray-50">Grand Total</td>
                                    <td className="p-4 text-center"></td>
                                    {visibleQuotations.map(q => (
                                        <td key={q.id} className={`p-4 text-right text-lg ${cheapestId === q.id ? 'text-green-700 bg-green-50' : 'text-gray-900'}`}>
                                            ₹{q.totalAmount.toLocaleString()}
                                            <Button size="sm" className={`w-full mt-2 ${cheapestId === q.id ? 'bg-green-600' : 'bg-gray-800'}`} onClick={() => handleSelectAttempt(q)}>
                                                Select Order
                                            </Button>
                                        </td>
                                    ))}
                                    <td className="p-4 bg-purple-50">
                                        <Button size="sm" className="w-full bg-purple-600 hover:bg-purple-700" onClick={() => handleConfirmSelection('split')}>
                                            <Split className="w-3 h-3 mr-2" /> Confirm Split
                                        </Button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </Card>
                </div>

                {/* Justification Modal */}
                {isJustifyOpen && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Justification Required</h3>
                            <div className="bg-amber-50 text-amber-800 p-3 rounded-lg text-sm mb-4 flex gap-2">
                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                <p>You have selected a supplier that is <strong>not the lowest bidder (L1)</strong>. Please provide a justification for this decision (e.g., quality, delivery time, past performance) for approval.</p>
                            </div>
                            <textarea
                                className="w-full border rounded-lg p-3 text-sm focus:ring-2 focus:ring-purple-500 outline-none"
                                rows={4}
                                placeholder="Enter justification here..."
                                value={justification}
                                onChange={(e) => setJustification(e.target.value)}
                            />
                            <div className="flex justify-end gap-3 mt-6">
                                <Button variant="ghost" onClick={() => setIsJustifyOpen(false)}>Cancel</Button>
                                <Button onClick={confirmJustifiedSelection}>Confirm Selection</Button>
                            </div>
                        </div>
                    </div>
                )}
             </div>
        </div>
    );
}
