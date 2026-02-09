
import React from 'react';

const statusStyles = {
    // Green
    APPROVED: 'bg-green-50 text-green-700 border-green-200',
    COMPLETED: 'bg-green-50 text-green-700 border-green-200',
    ORDERED: 'bg-green-50 text-green-700 border-green-200',
    SELECTED: 'bg-green-50 text-green-700 border-green-200',
    SUBMITTED: 'bg-green-50 text-green-700 border-green-200',
    
    // Amber
    PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
    SENT_TO_PURCHASING: 'bg-amber-50 text-amber-700 border-amber-200',
    IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
    
    // Red
    REJECTED: 'bg-red-50 text-red-700 border-red-200',
    CANCELLED: 'bg-red-50 text-red-700 border-red-200',
    
    // Blue
    DRAFT: 'bg-blue-50 text-blue-700 border-blue-200',
    NEW: 'bg-blue-50 text-blue-700 border-blue-200',
};

const StatusBadge = ({ status }) => {
    const normalizedStatus = status ? status.toUpperCase() : 'UNKNOWN';
    const style = statusStyles[normalizedStatus] || 'bg-gray-50 text-gray-700 border-gray-200';

    return (
        <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${style}`}>
            {normalizedStatus.replace(/_/g, ' ')}
        </span>
    );
};

export default StatusBadge;
