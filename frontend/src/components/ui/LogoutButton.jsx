"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import Button from './Button'; // Assuming Button component exists, or use raw button

export default function LogoutButton({ className = "" }) {
  const router = useRouter();

  const handleLogout = () => {
    // Clear auth data
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token');
      localStorage.removeItem('user'); // Basic cleanup
      localStorage.removeItem('role'); 
    }
    
    // Redirect to home
    router.push('/');
  };

  return (
    <button 
        onClick={handleLogout}
        className={`flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors font-medium px-4 py-2 hover:bg-red-50 rounded-lg ${className}`}
        title="Sign Out"
    >
        <LogOut className="w-5 h-5" />
        <span>Logout</span>
    </button>
  );
}
