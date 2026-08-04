import React from 'react';

interface ToastProps {
  message: string;
  isError?: boolean;
}

export const Toast: React.FC<ToastProps> = ({ message, isError }) => {
  return (
    <div
      className={`fixed bottom-6 start-6 z-50 bg-[var(--panel)] border border-[var(--border)] px-4 py-3 rounded-lg text-xs font-medium text-[var(--text)] shadow-2xl flex items-center gap-2 ${
        isError ? 'border-s-4 border-s-[var(--danger)]' : 'border-s-4 border-s-[var(--ok)]'
      }`}
    >
      <span>{message}</span>
    </div>
  );
};
