import React, { useState, useMemo } from 'react';
import { isToday, isYesterday } from 'date-fns';
import { formatDateSafe, parseISOSafe } from '../../utils/date';
import {
  ArrowDownToLine, ArrowLeftRight, ArrowUpFromLine, PiggyBank,
  ShoppingBag, Shuffle, Trash2, Tag, Wallet, RefreshCw, Plus,
  Search, Filter, SlidersHorizontal, X,
} from 'lucide-react';
import { usePurchaseStore } from '../../store/usePurchaseStore';
import { useModalStore } from '../../store/useModalStore';
import { formatCurrency } from '../../utils/currency';
import { Modal } from '../ui/Modal';
import type { Transaction, TransactionType } from '../../types';

const TX_ICONS: Record<string, React.ReactNode> = {
  add_money: <ArrowDownToLine size={15} />,
  move_money: <ArrowLeftRight size={15} />,
  redistribute: <Shuffle size={15} />,
  price_change: <Tag size={15} />,
  mark_purchased: <ShoppingBag size={15} />,
  remove_product: <Trash2 size={15} />,
  goal_contribute: <PiggyBank size={15} />,
  goal_withdraw: <ArrowUpFromLine size={15} />,
  fund_adjustment: <Wallet size={15} />,
};

const TX_COLORS: Record<string, string> = {
  add_money: '#059669',
  move_money: '#64748b',
  redistribute: '#64748b',
  price_change: '#64748b',
  mark_purchased: '#64748b',
  remove_product: '#64748b',
  goal_contribute: '#64748b',
  goal_withdraw: '#64748b',
  fund_adjustment: '#059669',
};

const TX_TYPE_LABELS: Record<TransactionType, string> = {
  add_money: 'Add Money',
  move_money: 'Move Money',
  redistribute: 'Redistribute',
  price_change: 'Price Change',
  mark_purchased: 'Purchased',
  remove_product: 'Removed Product',
  goal_contribute: 'Goal Contribution',
  goal_withdraw: 'Goal Withdrawal',
  fund_adjustment: 'Fund Adjustment',
};

function TxAmount({ tx }: { tx: Transaction }) {
  if (tx.type === 'add_money') {
    return <span className="text-sm font-bold tabular-nums text-emerald-600 dark:text-emerald-400">+{formatCurrency(tx.amountPaise)}</span>;
  }
  if (tx.type === 'move_money') {
    return <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text)' }}>{formatCurrency(tx.amountPaise)}</span>;
  }
  if (tx.type === 'mark_purchased') {
    return <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text)' }}>-{formatCurrency(tx.amountPaise)}</span>;
  }
  if (tx.type === 'goal_contribute') {
    return <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text)' }}>+{formatCurrency(tx.amountPaise)}</span>;
  }
  if (tx.type === 'goal_withdraw') {
    return <span className="text-sm font-bold tabular-nums" style={{ color: 'var(--text)' }}>-{formatCurrency(tx.amountPaise)}</span>;
  }
  if (tx.type === 'fund_adjustment') {
    const isPositive = tx.fundDeltaPaise !== undefined && tx.fundDeltaPaise > 0;
    const sign = isPositive
      ? '+'
      : tx.fundDeltaPaise !== undefined && tx.fundDeltaPaise < 0
        ? '−'
        : '';
    return (
      <span
        className={`text-sm font-bold tabular-nums ${isPositive ? 'text-emerald-600 dark:text-emerald-400' : ''}`}
        style={isPositive ? undefined : { color: 'var(--text)' }}
      >
        {sign}{formatCurrency(tx.amountPaise)}
      </span>
    );
  }
  if ((tx.type === 'redistribute' || tx.type === 'remove_product' || tx.type === 'price_change') && tx.amountPaise > 0) {
    return <span className="text-sm font-semibold tabular-nums" style={{ color: 'var(--text)' }}>{formatCurrency(tx.amountPaise)}</span>;
  }
  return null;
}

function shortTxTitle(tx: Transaction): string {
  const quoted = Array.from(tx.description.matchAll(/"([^"]+)"/g)).map((m) => m[1]);
  if (tx.type === 'move_money' && quoted.length >= 2) return `${quoted[0]} → ${quoted[1]}`;
  if ((tx.type === 'mark_purchased' || tx.type === 'price_change' || tx.type === 'remove_product' || tx.type === 'goal_contribute' || tx.type === 'goal_withdraw') && quoted[0]) {
    return quoted[0];
  }
  if (tx.allocations && tx.allocations.length === 1) return tx.allocations[0].productName;
  if (tx.allocations && tx.allocations.length > 1) return `${tx.allocations.length} products`;
  return TX_TYPE_LABELS[tx.type] ?? tx.type;
}

function TxRow({ tx, onSelect }: { tx: Transaction; onSelect: (tx: Transaction) => void }) {
  const color = TX_COLORS[tx.type] ?? '#64748b';
  const title = shortTxTitle(tx);
  const typeLabel = TX_TYPE_LABELS[tx.type] ?? tx.type;

  return (
    <button
      type="button"
      onClick={() => onSelect(tx)}
      className="w-full flex items-center gap-3 p-4 rounded-xl text-left transition-shadow hover:shadow-sm cursor-pointer select-none"
      style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
      aria-label={`View details for ${tx.description}`}
    >
      <div
        className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: `${color}20`, color }}
      >
        {TX_ICONS[tx.type]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>
          {title}
        </p>
        <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
          {title !== typeLabel ? `${typeLabel} · ` : ''}{formatDateSafe(tx.date, 'h:mm a')}
        </p>
      </div>
      <div className="text-right flex-shrink-0">
        <TxAmount tx={tx} />
      </div>
    </button>
  );
}

function getRelativeDateLabel(dateStr?: string | null): string {
  if (!dateStr) return 'Recent';
  const parsed = parseISOSafe(dateStr);
  if (!parsed) return 'Recent';
  if (isToday(parsed)) return 'Today';
  if (isYesterday(parsed)) return 'Yesterday';
  return formatDateSafe(dateStr, 'MMMM d, yyyy', 'Recent');
}

function groupByDate(transactions: Transaction[]): { date: string; txs: Transaction[] }[] {
  const groups: Record<string, Transaction[]> = {};
  for (const tx of transactions) {
    const key = getRelativeDateLabel(tx.date);
    if (!groups[key]) groups[key] = [];
    groups[key].push(tx);
  }
  return Object.entries(groups).map(([date, txs]) => ({ date, txs }));
}

function matchesQuickOrTypeFilter(tx: Transaction, filter: string): boolean {
  if (filter === 'all') return true;
  if (filter === 'added') return tx.type === 'add_money' || tx.type === 'fund_adjustment';
  if (filter === 'moves') return tx.type === 'move_money' || tx.type === 'redistribute';
  if (filter === 'goals') return tx.type === 'goal_contribute' || tx.type === 'goal_withdraw';
  return tx.type === filter;
}

export function TransactionHistory() {
  const { transactions } = usePurchaseStore();
  const { openAddMoney } = useModalStore();

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [showFilters, setShowFilters] = useState(false);
  const [viewingTx, setViewingTx] = useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    let list = [...transactions];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((tx) =>
        tx.description.toLowerCase().includes(q) ||
        (tx.notes ?? '').toLowerCase().includes(q) ||
        (tx.allocations ?? []).some((a) => a.productName.toLowerCase().includes(q))
      );
    }

    if (typeFilter !== 'all') {
      list = list.filter((tx) => matchesQuickOrTypeFilter(tx, typeFilter));
    }

    if (sortOrder === 'oldest') {
      list.reverse();
    }

    return list;
  }, [transactions, search, typeFilter, sortOrder]);

  const groups = useMemo(() => groupByDate(filteredTransactions), [filteredTransactions]);

  if (transactions.length === 0) {
    return (
      <div className="mt-3 sm:mt-6 py-6 sm:py-12 px-4 flex flex-col items-center rounded-2xl"
           style={{ border: '1.5px dashed var(--border)', backgroundColor: 'var(--surface)' }}>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-2"
             style={{ backgroundColor: 'var(--surface-2)' }}>
          <RefreshCw size={20} style={{ color: 'var(--text-subtle)' }} />
        </div>
        <h3 className="text-sm sm:text-base font-bold mb-0.5 text-center" style={{ color: 'var(--text)' }}>No transactions yet</h3>
        <p className="text-xs mb-3 text-center max-w-xs" style={{ color: 'var(--text-muted)' }}>
          Add money or allocate funds to see your activity log here.
        </p>
        <button
          onClick={() => openAddMoney()}
          className="h-10 min-h-[40px] flex items-center gap-1.5 px-4 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] transition-all shadow-sm cursor-pointer"
        >
          <Plus size={15} />
          Add Money to Fund
        </button>
      </div>
    );
  }

  const activeFilterCount = (typeFilter !== 'all' ? 1 : 0) + (sortOrder !== 'newest' ? 1 : 0);
  const viewingColor = viewingTx ? (TX_COLORS[viewingTx.type] ?? '#64748b') : '#64748b';

  return (
    <div className="mt-4 sm:mt-6 flex flex-col gap-3.5">
      {/* Combined Search + Filter Bar */}
      <div
        className="flex items-center rounded-xl overflow-hidden transition-colors"
        style={{ backgroundColor: 'var(--surface)', border: '1.5px solid var(--border)' }}
      >
        <div className="relative flex-1 min-w-0">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            aria-label="Search transactions"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by description, product, or note..."
            className="w-full pl-10 pr-8 h-11 text-sm bg-transparent outline-none"
            style={{ color: 'var(--text)' }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-md transition-colors hover:opacity-75 cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
            >
              <X size={15} />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
          className={`h-11 shrink-0 flex items-center justify-center gap-1.5 px-3.5 text-sm font-medium border-l transition-colors cursor-pointer ${showFilters ? 'bg-sky-50 text-sky-600 dark:bg-sky-950/40 dark:text-sky-400' : ''}`}
          style={{ borderColor: 'var(--border)', color: showFilters ? undefined : 'var(--text)' }}
        >
          <SlidersHorizontal size={15} />
          <span>Filter</span>
          {activeFilterCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-500 text-white leading-none">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Quick Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Quick transaction filters">
        {([
          { value: 'all', label: `All (${transactions.length})` },
          { value: 'added', label: `Added (${transactions.filter((tx) => matchesQuickOrTypeFilter(tx, 'added')).length})` },
          { value: 'moves', label: `Moves (${transactions.filter((tx) => matchesQuickOrTypeFilter(tx, 'moves')).length})` },
          { value: 'mark_purchased', label: `Purchased (${transactions.filter((tx) => matchesQuickOrTypeFilter(tx, 'mark_purchased')).length})` },
          { value: 'goals', label: `Goals (${transactions.filter((tx) => matchesQuickOrTypeFilter(tx, 'goals')).length})` },
        ] as const).map(({ value, label }) => {
          const active = typeFilter === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => setTypeFilter(value)}
              className="flex-none min-h-[34px] px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer select-none"
              style={
                active
                  ? { backgroundColor: 'var(--accent-progress-bg)', color: 'var(--accent-fund)', border: '1px solid var(--accent-fund)' }
                  : { backgroundColor: 'var(--surface)', color: 'var(--text-muted)', border: '1px solid var(--border)' }
              }
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Collapsible Filter Panel */}
      {showFilters && (
        <div
          className="rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3"
          style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          <div>
            <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-muted)' }}>Type</label>
            <select
              aria-label="Filter transactions by type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full text-sm rounded-lg px-2.5 py-2 outline-none"
              style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' }}
            >
              <option value="all">All Types</option>
              {Object.entries(TX_TYPE_LABELS).map(([type, label]) => (
                <option key={type} value={type}>{label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium block mb-1" style={{ color: 'var(--text-muted)' }}>Sort order</label>
            <select
              aria-label="Sort transactions"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'newest' | 'oldest')}
              className="w-full text-sm rounded-lg px-2.5 py-2 outline-none"
              style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)' }}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => { setSearch(''); setTypeFilter('all'); setSortOrder('newest'); }}
              className="text-xs px-3 py-2 rounded-lg transition-colors cursor-pointer"
              style={{ color: 'var(--text-muted)', border: '1px solid var(--border)' }}
            >
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* Results count */}
      <p className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
        Showing {filteredTransactions.length} of {transactions.length} {transactions.length === 1 ? 'transaction' : 'transactions'}
      </p>

      {/* Transaction List */}
      {filteredTransactions.length === 0 ? (
        <div
          className="py-12 flex flex-col items-center justify-center rounded-2xl text-center p-4"
          style={{ backgroundColor: 'var(--surface)', border: '1px dashed var(--border)' }}
        >
          <Filter size={32} style={{ color: 'var(--text-subtle)' }} className="mb-2" />
          <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
            No transactions match your search
          </p>
          <p className="text-xs mt-1 mb-3" style={{ color: 'var(--text-muted)' }}>
            Try adjusting your search terms or filter selection.
          </p>
          <button
            type="button"
            onClick={() => { setSearch(''); setTypeFilter('all'); setSortOrder('newest'); }}
            className="text-xs px-3 py-1.5 rounded-lg text-sky-500 hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map(({ date, txs }) => (
            <section key={date}>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-2 px-0.5" style={{ color: 'var(--text-muted)' }}>
                {date}
              </h3>
              <div className="flex flex-col gap-2">
                {txs.map((tx) => (
                  <TxRow key={tx.id} tx={tx} onSelect={setViewingTx} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Centered Transaction Details Popup */}
      <Modal
        isOpen={Boolean(viewingTx)}
        onClose={() => setViewingTx(null)}
        title="Transaction details"
        size="sm"
        isConfirmation
      >
        {viewingTx && (
          <div className="flex flex-col gap-3.5">
            <div
              className="rounded-xl px-3.5 py-3 flex items-center justify-between"
              style={{ backgroundColor: 'var(--surface-2)' }}
            >
              <span className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
                Amount
              </span>
              <TxAmount tx={viewingTx} />
            </div>

            <dl className="flex flex-col gap-2.5 text-xs">
              <div className="flex justify-between items-center gap-3 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
                <dt style={{ color: 'var(--text-muted)' }}>Type</dt>
                <dd>
                  <span
                    className="px-2 py-0.5 rounded-full font-semibold"
                    style={{ backgroundColor: `${viewingColor}20`, color: viewingColor }}
                  >
                    {TX_TYPE_LABELS[viewingTx.type] ?? viewingTx.type}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between items-baseline gap-3 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
                <dt style={{ color: 'var(--text-muted)' }}>Date</dt>
                <dd className="font-semibold text-right" style={{ color: 'var(--text)' }}>
                  {formatDateSafe(viewingTx.date, 'EEEE, MMM d, yyyy · h:mm a')}
                </dd>
              </div>
              <div className="flex flex-col gap-1 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
                <dt style={{ color: 'var(--text-muted)' }}>Description</dt>
                <dd className="font-medium leading-relaxed" style={{ color: 'var(--text)' }}>
                  {viewingTx.description}
                </dd>
              </div>
              {viewingTx.notes && (
                <div className="flex flex-col gap-1 pb-2 border-b" style={{ borderColor: 'var(--border)' }}>
                  <dt style={{ color: 'var(--text-muted)' }}>Notes</dt>
                  <dd className="whitespace-pre-wrap leading-relaxed" style={{ color: 'var(--text)' }}>
                    {viewingTx.notes}
                  </dd>
                </div>
              )}
              {viewingTx.allocations && viewingTx.allocations.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <dt style={{ color: 'var(--text-muted)' }}>Allocations</dt>
                  <dd className="flex flex-col gap-1">
                    {viewingTx.allocations.map((a) => (
                      <div key={a.productId} className="flex justify-between gap-2">
                        <span style={{ color: 'var(--text)' }}>{a.productName}</span>
                        <span className="font-semibold tabular-nums" style={{ color: viewingColor }}>
                          {formatCurrency(a.amountPaise)}
                        </span>
                      </div>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </Modal>
    </div>
  );
}
