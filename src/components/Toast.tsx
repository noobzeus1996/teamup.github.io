import React from 'react';
import { useApp } from '../context/AppContext';

export function Toast() {
  const { toastMessage } = useApp();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-20 start-6 z-50 px-gutter-md py-gutter-sm rounded-md bg-surface-elevated border border-primary/50 text-on-surface shadow-lg flex items-center gap-gutter-sm transition-opacity duration-surface-enter"
    >
      <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
        check_circle
      </span>
      <span className="font-label text-label-md">{toastMessage}</span>
    </div>
  );
}
