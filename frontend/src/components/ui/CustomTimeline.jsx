"use client";

import React from 'react';
import Breadcrumb from '@/components/ui/Breadcrumb';

export default function CustomTimeline({ currentStatus, history = [] }) {
  let steps = [
    { key: 'SUBMITTED', label: 'Start', date: '' },
    { key: 'SEEN_BY_INVENTORY', label: 'Inventory', date: '' },
    { key: 'VERIFIED', label: 'Verification', date: '' },
    { key: 'SENT_TO_PURCHASING', label: 'Contracting', date: '' }, 
    { key: 'SEEN_BY_PURCHASING', label: 'Processing', date: '' },
    { key: 'APPROVED', label: 'Approved', date: '' },
    { key: 'ORDERED', label: 'Ordered', date: '' }
  ];

  if (currentStatus === 'FULFILLED_BY_INVENTORY') {
    steps = [
        { key: 'SUBMITTED', label: 'Start', date: '' },
        { key: 'SEEN_BY_INVENTORY', label: 'Inventory', date: '' },
        { key: 'VERIFIED', label: 'Verification', date: '' },
        { key: 'FULFILLED_BY_INVENTORY', label: 'Fulfilled by Inventory', date: '' }
    ];
  }

  // Helper to find date from history if exists
  const getStepDate = (stepKey) => {
    const entry = history.find(h => h.status === stepKey);
    if (!entry) return null;
    return new Date(entry.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const currentIndex = steps.findIndex(s => s.key === currentStatus);
  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div className="w-full py-12 overflow-x-auto">
      <div className="flex items-center justify-between min-w-[600px] relative px-4">
        
        {/* Connecting Line - Background */}
        <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -z-10 transform -translate-y-1/2" />
        
        {/* Connecting Line - Active Progress */}
        <div 
            className="absolute top-1/2 left-0 h-0.5 bg-green-500 -z-10 transform -translate-y-1/2 transition-all duration-700"
            style={{ width: `${(activeIndex / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, index) => {
          const isCompleted = index <= activeIndex;
          const isCurrent = index === activeIndex;
          const date = getStepDate(step.key);

          return (
            <div key={step.key} className="flex flex-col items-center relative group">
                {/* Date Label (Top) */}
                <div className={`absolute -top-8 text-xs font-medium whitespace-nowrap mb-2 ${isCompleted ? 'text-text-primary' : 'text-text-muted/50'}`}>
                    {date || (isCurrent ? 'In Progress' : '')}
                </div>

                {/* Circle Icon */}
                <div 
                    className={`
                        w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 bg-white transition-all duration-300
                        ${isCompleted ? 'border-green-500 text-green-500' : 'border-gray-300 text-gray-300'}
                        ${isCurrent ? 'ring-4 ring-green-100 scale-110' : ''}
                    `}
                >
                    {isCompleted ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                    ) : (
                        <div className="w-2 h-2 rounded-full bg-gray-200" />
                    )}
                </div>

                {/* Step Label (Bottom) */}
                <div className={`absolute -bottom-8 text-xs font-medium whitespace-nowrap mt-2 ${isCompleted ? 'text-text-primary' : 'text-text-muted'}`}>
                    {step.label}
                </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
