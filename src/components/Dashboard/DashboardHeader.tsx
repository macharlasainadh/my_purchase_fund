import React from 'react';
import { Package } from 'lucide-react';
import { usePurchaseStore } from '../../store/usePurchaseStore';
import { useModalStore } from '../../store/useModalStore';

export function DashboardHeader() {
  const activeTab = usePurchaseStore((state) => state.activeTab);
  const { openProductForm } = useModalStore();

  if (activeTab !== 'products') {
    return null;
  }

  return (
    <header
      className="hidden lg:block lg:sticky lg:top-0 z-30"
      style={{ backgroundColor: 'var(--surface)', borderBottom: '1px solid var(--border)', boxShadow: '0 1px 8px 0 rgba(0,0,0,0.07)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between py-2.5 gap-2">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Your planned items and allocations.
          </p>
          <button
            onClick={() => openProductForm()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 transition-colors cursor-pointer"
          >
            <Package size={14} />
            <span>Add Product</span>
          </button>
        </div>
      </div>
    </header>
  );
}
