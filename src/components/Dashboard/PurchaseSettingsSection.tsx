import React from 'react';
import { ArrowRightLeft, Equal, HardDrive, RefreshCw } from 'lucide-react';
import { usePurchaseStore } from '../../store/usePurchaseStore';
import { useModalStore } from '../../store/useModalStore';

export function PurchaseSettingsSection() {
  const { products, purchasedProducts, goals, transactions } = usePurchaseStore();
  const { openDataManagement, openMoveMoney, openRedistribute, openEqualDistribute } = useModalStore();

  return (
    <div className="mt-4 sm:mt-6 flex flex-col gap-4 max-w-2xl">
      <div>
        <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
          Purchase Fund settings
        </h2>
        <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
          Manage fund actions, local data, backups, and exports.
        </p>
      </div>

      {/* Fund Actions */}
      <section
        className="rounded-2xl p-4 sm:p-5 flex flex-col gap-3"
        style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--text)' }}>Fund Actions</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            Move or rebalance funds across your active products.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => openMoveMoney()}
            className="h-10 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            <ArrowRightLeft size={14} />
            <span>Move Money</span>
          </button>

          <button
            type="button"
            onClick={openRedistribute}
            className="h-10 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            <RefreshCw size={14} />
            <span>Redistribute %</span>
          </button>

          <button
            type="button"
            onClick={openEqualDistribute}
            className="h-10 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            <Equal size={14} />
            <span>Distribute Equally</span>
          </button>
        </div>
      </section>

      {/* Data Management */}
      <section
        className="rounded-2xl p-4 sm:p-5 flex flex-col gap-4"
        style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div>
          <h3 className="text-sm font-bold" style={{ color: 'var(--text)' }}>Data Management</h3>
          <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
            {products.length} active {products.length === 1 ? 'product' : 'products'} ·{' '}
            {goals.length} {goals.length === 1 ? 'goal' : 'goals'} ·{' '}
            {purchasedProducts.length} purchased ·{' '}
            {transactions.length} {transactions.length === 1 ? 'transaction' : 'transactions'} on this device.
          </p>
        </div>

        <div className="pt-3 border-t flex items-center justify-between gap-3" style={{ borderColor: 'var(--border)' }}>
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>Backup & Export</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Download JSON backup, restore from backup, or export CSVs.
            </p>
          </div>
          <button
            type="button"
            onClick={openDataManagement}
            className="h-10 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors hover:opacity-90"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            <HardDrive size={14} />
            <span>Manage Data</span>
          </button>
        </div>
      </section>
    </div>
  );
}
