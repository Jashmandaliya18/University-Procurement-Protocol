import React from 'react';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyles = "px-4 py-2 rounded-[6px] font-semibold transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-primary text-white hover:bg-[#1e3a8a]/90 focus:ring-primary", // deep academic blue
    secondary: "bg-surface text-text-primary border border-border hover:bg-gray-100 focus:ring-gray-200",
    outline: "bg-transparent border border-primary text-primary hover:bg-blue-50 focus:ring-primary",
    ghost: "bg-transparent text-text-primary hover:bg-gray-100",
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;
