"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Breadcrumb() {
  const pathname = usePathname();
  
  // Split path and remove empty strings
  const segments = pathname.split('/').filter(Boolean);

  // Generate crumbs
  const crumbs = segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join('/')}`;
    // Format label: "request-material" -> "Request Material"
    const label = segment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase());
      
    return { href, label };
  });

  return (
    <nav className="flex items-center text-sm text-text-muted mb-6" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-3">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;

          return (
            <li key={crumb.href} className="inline-flex items-center">
              {index > 0 && (
                <svg className="w-3 h-3 text-gray-400 mx-1" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m1 9 4-4-4-4"/>
                </svg>
              )}
              {isLast ? (
                <span className="ml-1 font-medium text-text-primary md:ml-2">
                  {crumb.label}
                </span>
              ) : (
                <Link 
                  href={crumb.href}
                  className="inline-flex items-center ml-1 font-medium hover:text-primary md:ml-2"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
