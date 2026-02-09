import React from 'react';

const Input = ({ label, id, error, className = '', ...props }) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-text-primary">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`
          flex h-10 w-full rounded-[6px] border border-border bg-white px-3 py-2 text-sm text-text-primary
          placeholder:text-text-muted
          focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
          disabled:cursor-not-allowed disabled:opacity-50
          transition-colors duration-150
          ${error ? 'border-red-500 focus:ring-red-200 focus:border-red-500' : ''}
        `}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
};

export default Input;
