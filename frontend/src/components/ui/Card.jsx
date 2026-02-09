import React from 'react';

const Card = ({ children, className = '', ...props }) => {
  return (
    <div 
      className={`bg-white border border-border rounded-[6px] p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
