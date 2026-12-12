import React, { lazy, Suspense, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Database,
  Layers,
  Pencil,
  PlusCircle,
  ShoppingCart,
  Wallet,
  X as XIcon,
} from 'lucide-react';
import { selectFundSummary, usePurchaseStore } from '../../store/usePurchaseStore';
import { useModalStore } from '../../store/useModalStore';
import { formatCurrency, formatPercent, paiseToRupees, rupeesToPaise } from '../../utils/currency';

const AllocationChart = lazy(() =>
  import('./AllocationChart').then((module) => ({ default: module.AllocationChart })),
);

function EditableFundValue({
  totalFundPaise,
  minRequiredPaise,
  color,
  onSave,
}: {
  totalFundPaise: number;
  minRequiredPaise: number;
  color: string;
  onSave: (paise: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  function start() {
    setVal(String(paiseToRupees(totalFundPaise)));
    setErr('');
    setEditing(true);
    setTimeout(() => {
      inputRef.current?.select();
    }, 10);
  }

  function commit() {
    const newPaise = rupeesToPaise(parseFloat(val) || 0);
    if (newPaise < minRequiredPaise) {
      setErr(`Min ${formatCurrency(minRequiredPaise)}`);
      return;
    }
    onSave(newPaise);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1">
          <span className="text-sm font-bold" style={{ color }}>₹</span>
          <input
            ref={inputRef}
            type="number"
            value={val}
            onChange={(e) => {
              setVal(e.target.value);
              setErr('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') setEditing(false);
            }}
            className="w-28 px-2 py-1 text-base font-bold rounded-lg outline-none"
            style={{
              backgroundColor: 'var(--surface)',
              color: 'var(--text)',
              border: '1.5px solid var(--accent-fund)',
            }}
          />
          <button
            type="button"
            onClick={commit}
            aria-label="Save fund total"
            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-500/10"
          >
            <Check size={15} />
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            aria-label="Cancel editing fund total"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-500/10"
          >
            <XIcon size={15} />
          </button>
        </div>
        {err && <p className="text-xs text-rose-500">{err}</p>}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={start}
      title="Click to edit total fund"
      className="group/edit inline-flex items-center gap-1.5 text-left cursor-pointer"
    >
      <span
        className="text-xl sm:text-2xl font-extrabold leading-tight tabular-nums break-all"
        style={{ color }}
      >
        {formatCurrency(totalFundPaise)}
      </span>
      <Pencil
        size={13}
        className="opacity-50 group-hover/edit:opacity-100 transition-opacity flex-shrink-0"
        style={{ color }}
      />
    </button>
  );
}

function MetricTile({
  icon,
  label,
  value,
  color,
  bg,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  color: string;
  bg: string;
}) {
  return (
    <div
      className="rounded-2xl p-3.5 flex flex-col justify-between gap-2 min-w-0"
      style={{
        backgroundColor: bg,
        border: `1.5px solid color-mix(in srgb, ${color} 22%, transparent)`,
      }}
    >
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="flex-shrink-0">{icon}</span>
        <span className="text-xs font-semibold truncate" style={{ color }}>
          {label}
        </span>
      </div>
      <p
        className="text-base sm:text-lg font-bold leading-tight tabular-nums break-words"
        style={{ color }}
      >
        {value}
      </p>
    </div>
  );
}

export function OverviewSection() {
  const store = usePurchaseStore();
  const { setTotalFund, totalFundPaise } = store;
  const { openAddMoney } = useModalStore();
  const summary = selectFundSummary(store);

  const stillNeededColor =
    summary.remainingRequiredPaise > 0 ? 'var(--accent-needed)' : 'var(--accent-free)';
  const stillNeededBg =
    summary.remainingRequiredPaise > 0 ? 'var(--accent-needed-bg)' : 'var(--accent-free-bg)';

  return (
    <div className="mt-5 flex flex-col gap-4">
      {/* Total Fund Hero Card */}
      <section
        className="rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--accent-fund-bg)',
          border: '1.5px solid color-mix(in srgb, var(--accent-fund) 28%, transparent)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: 'color-mix(in srgb, var(--accent-fund) 16%, transparent)' }}
          >
            <Wallet size={18} style={{ color: 'var(--accent-fund)' }} />
          </div>
          <div className="min-w-0 flex flex-col gap-0.5">
            <span
              className="text-[11px] font-bold uppercase tracking-wider"
              style={{ color: 'var(--accent-fund)', opacity: 0.85 }}
            >
              Total Fund
            </span>
            <EditableFundValue
              totalFundPaise={summary.totalFundPaise}
              minRequiredPaise={summary.totalCommittedPaise}
              color="var(--accent-fund)"
              onSave={setTotalFund}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => openAddMoney()}
          className="h-10 px-3.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] transition-all flex items-center gap-1.5 shrink-0 cursor-pointer shadow-sm"
        >
          <PlusCircle size={15} />
          <span className="whitespace-nowrap">Add Money</span>
        </button>
      </section>

      {/* 2x2 Core Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3" aria-label="Fund metrics">
        <MetricTile
          icon={<Database size={15} style={{ color: 'var(--accent-allocated)' }} />}
          label="Allocated"
          value={formatCurrency(summary.totalAllocatedPaise)}
          color="var(--accent-allocated)"
          bg="var(--accent-allocated-bg)"
        />
        <MetricTile
          icon={<Layers size={15} style={{ color: 'var(--accent-free)' }} />}
          label="Unallocated"
          value={formatCurrency(summary.unallocatedPaise)}
          color="var(--accent-free)"
          bg="var(--accent-free-bg)"
        />
        <MetricTile
          icon={<ShoppingCart size={15} style={{ color: 'var(--accent-required)' }} />}
          label="Total Required"
          value={formatCurrency(summary.totalRequiredPaise)}
          color="var(--accent-required)"
          bg="var(--accent-required-bg)"
        />
        <MetricTile
          icon={<AlertCircle size={15} style={{ color: stillNeededColor }} />}
          label="Still Needed"
          value={formatCurrency(summary.remainingRequiredPaise)}
          color={stillNeededColor}
          bg={stillNeededBg}
        />
      </section>

      {/* Overall Progress */}
      <section
        className="rounded-2xl p-4 flex flex-col gap-2"
        style={{
          backgroundColor: 'var(--accent-progress-bg)',
          border: '1.5px solid color-mix(in srgb, var(--accent-progress) 25%, transparent)',
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold" style={{ color: 'var(--accent-progress)' }}>
            Overall Progress
          </span>
          <span className="text-sm font-black tabular-nums" style={{ color: 'var(--accent-progress)' }}>
            {formatPercent(summary.overallProgressPercent)}
          </span>
        </div>
        <div
          className="w-full h-2.5 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bar-track, rgba(0,0,0,0.08))' }}
        >
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${Math.min(summary.overallProgressPercent, 100)}%`,
              backgroundColor: 'var(--accent-progress)',
            }}
          />
        </div>
        <p className="text-xs tabular-nums" style={{ color: 'var(--accent-progress)', opacity: 0.85 }}>
          {formatCurrency(summary.totalAllocatedPaise)} allocated of {formatCurrency(summary.totalRequiredPaise)} required
        </p>
      </section>

      {/* Allocation Chart or Empty State */}
      {totalFundPaise === 0 ? (
        <section
          className="rounded-2xl p-6 text-center flex flex-col items-center gap-3"
          style={{ backgroundColor: 'var(--surface)', border: '1px dashed var(--border-strong)' }}
        >
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-fund-bg)', color: 'var(--accent-fund)' }}
          >
            <Wallet size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
              Start your purchase fund
            </h2>
            <p className="text-xs mt-1 max-w-sm" style={{ color: 'var(--text-muted)' }}>
              Add money to see your fund allocation breakdown across products and goals.
            </p>
          </div>
          <button
            type="button"
            onClick={() => openAddMoney()}
            className="h-10 px-4 rounded-xl text-xs font-semibold text-white bg-indigo-500 hover:bg-indigo-600 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle size={15} />
            Add Money
          </button>
        </section>
      ) : (
        <Suspense
          fallback={
            <div
              className="h-48 rounded-2xl animate-pulse"
              role="status"
              aria-label="Loading allocation chart"
              style={{ backgroundColor: 'var(--surface-2)' }}
            />
          }
        >
          <AllocationChart />
        </Suspense>
      )}
    </div>
  );
}
