import React, { useMemo, useState } from 'react';
import { differenceInDays, differenceInMonths } from 'date-fns';
import { Calendar, History, Pencil, Target, Trash2, TrendingUp, Trophy } from 'lucide-react';
import { usePurchaseStore } from '../../store/usePurchaseStore';
import { useModalStore } from '../../store/useModalStore';
import { formatCurrency } from '../../utils/currency';
import { formatDateSafe, parseISOSafe } from '../../utils/date';
import { Modal } from '../ui/Modal';
import { CAT_EMOJI, GoalCard } from './GoalCard';
import type { Goal } from '../../types';

function GoalDetailModal({ goal, onClose }: { goal: Goal | null; onClose: () => void }) {
  const { transactions, deleteGoal, markGoalAchieved } = usePurchaseStore();
  const { openGoalForm, openGoalContribute, openConfirm } = useModalStore();

  const goalTransactions = useMemo(() => {
    if (!goal) return [];
    return transactions.filter(
      (tx) =>
        (tx.type === 'goal_contribute' || tx.type === 'goal_withdraw') &&
        (tx.toProductId === goal.id ||
          tx.fromProductId === goal.id ||
          tx.description.toLowerCase().includes(goal.name.toLowerCase())),
    );
  }, [transactions, goal]);

  if (!goal) return null;

  const percent =
    goal.targetAmountPaise === 0
      ? 0
      : Math.min(100, Math.round((goal.savedAmountPaise / goal.targetAmountPaise) * 1000) / 10);
  const remaining = Math.max(0, goal.targetAmountPaise - goal.savedAmountPaise);
  const accentLight = `${goal.color}18`;
  const accentMed = `${goal.color}35`;

  let daysLeft: number | null = null;
  let monthlyNeeded: number | null = null;
  if (goal.targetDate) {
    const target = parseISOSafe(goal.targetDate);
    if (target) {
      const now = new Date();
      daysLeft = differenceInDays(target, now);
      const monthsLeft = Math.max(0, differenceInMonths(target, now));
      if (monthsLeft > 0 && remaining > 0) {
        monthlyNeeded = Math.ceil(remaining / monthsLeft);
      }
    }
  }

  function handleDelete() {
    if (!goal) return;
    onClose();
    openConfirm(
      'Delete Goal',
      `Delete "${goal.name}"? ${goal.savedAmountPaise > 0 ? formatCurrency(goal.savedAmountPaise) + ' will be returned to your unallocated fund.' : ''}`,
      () => deleteGoal(goal.id),
    );
  }

  return (
    <Modal isOpen={Boolean(goal)} onClose={onClose} title={goal.name} size="md" isConfirmation>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="text-2xl">{CAT_EMOJI[goal.category]}</span>
            {goal.description && (
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {goal.description}
              </p>
            )}
          </div>
          {goal.achieved && (
            <span
              className="flex-shrink-0 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold text-white"
              style={{ backgroundColor: goal.color }}
            >
              <Trophy size={11} /> Achieved
            </span>
          )}
        </div>

        {/* Progress box */}
        <div
          className="rounded-xl p-3.5 flex flex-col gap-2.5"
          style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}
        >
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Saved</p>
              <p className="text-xl font-bold tabular-nums" style={{ color: goal.color }}>
                {formatCurrency(goal.savedAmountPaise)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Target</p>
              <p className="text-base font-semibold tabular-nums" style={{ color: 'var(--text)' }}>
                {formatCurrency(goal.targetAmountPaise)}
              </p>
            </div>
          </div>
          <div className="w-full h-2.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bar-track)' }}>
            <div
              className="h-full rounded-full progress-bar-fill"
              style={{ width: `${percent}%`, backgroundColor: goal.color }}
            />
          </div>
          <div className="flex justify-between text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            <span className="font-semibold" style={{ color: goal.color }}>{percent}%</span>
            <span>{remaining > 0 ? `${formatCurrency(remaining)} to go` : 'Goal reached!'}</span>
          </div>
        </div>

        {/* Stats row */}
        {(goal.targetDate || monthlyNeeded !== null || goal.monthlyContributionPaise) && (
          <div className="grid grid-cols-3 gap-2">
            {goal.targetDate && (
              <div className="flex flex-col items-center p-2.5 rounded-xl text-center" style={{ backgroundColor: accentLight }}>
                <Calendar size={13} style={{ color: goal.color }} className="mb-0.5" />
                <p className="text-xs font-semibold tabular-nums" style={{ color: goal.color }}>
                  {daysLeft !== null && daysLeft >= 0 ? `${daysLeft}d` : 'Overdue'}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  {formatDateSafe(goal.targetDate, 'MMM yy')}
                </p>
              </div>
            )}
            {monthlyNeeded !== null && (
              <div className="flex flex-col items-center p-2.5 rounded-xl text-center" style={{ backgroundColor: accentLight }}>
                <TrendingUp size={13} style={{ color: goal.color }} className="mb-0.5" />
                <p className="text-xs font-semibold tabular-nums" style={{ color: goal.color }}>
                  {formatCurrency(monthlyNeeded)}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>/ month</p>
              </div>
            )}
            {goal.monthlyContributionPaise && (
              <div className="flex flex-col items-center p-2.5 rounded-xl text-center" style={{ backgroundColor: accentLight }}>
                <Target size={13} style={{ color: goal.color }} className="mb-0.5" />
                <p className="text-xs font-semibold tabular-nums" style={{ color: goal.color }}>
                  {formatCurrency(goal.monthlyContributionPaise)}
                </p>
                <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>planned/mo</p>
              </div>
            )}
          </div>
        )}

        {goal.notes && (
          <div className="rounded-xl p-3 text-xs leading-relaxed whitespace-pre-wrap" style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)' }}>
            <p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
              Notes
            </p>
            {goal.notes}
          </div>
        )}

        {goalTransactions.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
              <History size={12} style={{ color: goal.color }} />
              Savings Activity ({goalTransactions.length})
            </p>
            <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
              {goalTransactions.slice(0, 10).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg"
                  style={{ backgroundColor: 'var(--surface-2)' }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-[11px]" style={{ color: 'var(--text)' }}>
                      {tx.type === 'goal_contribute' ? 'Deposit' : 'Withdrawal'}
                      {tx.notes ? ` · ${tx.notes}` : ''}
                    </p>
                    <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {formatDateSafe(tx.date, 'MMM d, yyyy')}
                    </p>
                  </div>
                  <span
                    className={`font-semibold text-xs ml-2 tabular-nums ${
                      tx.type === 'goal_contribute' ? 'text-emerald-600' : 'text-rose-500'
                    }`}
                  >
                    {tx.type === 'goal_contribute' ? '+' : '-'}{formatCurrency(tx.amountPaise)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => { onClose(); openGoalContribute(goal); }}
            className="flex-1 min-h-[42px] px-3 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-90 cursor-pointer flex items-center justify-center"
            style={{ backgroundColor: goal.color }}
          >
            + Contribute
          </button>
          {!goal.achieved && remaining === 0 && (
            <button
              type="button"
              onClick={() => { markGoalAchieved(goal.id); }}
              className="min-h-[42px] px-3 rounded-xl text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 cursor-pointer flex items-center justify-center"
              title="Mark Goal as Achieved"
              aria-label="Mark Goal as Achieved"
            >
              <Trophy size={15} />
            </button>
          )}
          <button
            type="button"
            onClick={() => { onClose(); openGoalForm(goal); }}
            className="min-h-[42px] px-3 rounded-xl text-xs cursor-pointer flex items-center justify-center"
            style={{ backgroundColor: accentMed, color: goal.color }}
            title="Edit goal"
            aria-label="Edit goal"
          >
            <Pencil size={15} />
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="min-h-[42px] px-3 rounded-xl text-xs text-rose-500 hover:bg-rose-500/10 cursor-pointer flex items-center justify-center"
            style={{ backgroundColor: 'var(--surface-2)' }}
            title="Delete goal"
            aria-label="Delete goal"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </Modal>
  );
}

export function GoalsSection() {
  const { goals } = usePurchaseStore();
  const { openGoalForm } = useModalStore();
  const [filter, setFilter] = useState<'all' | 'active' | 'achieved'>('all');
  const [viewingGoal, setViewingGoal] = useState<Goal | null>(null);

  const activeGoals = goals.filter((g) => !g.achieved);
  const achievedGoals = goals.filter((g) => g.achieved);
  const totalSaved = goals.reduce((s, g) => s + g.savedAmountPaise, 0);
  const totalTarget = goals.reduce((s, g) => s + g.targetAmountPaise, 0);
  const liveViewingGoal = viewingGoal ? goals.find((g) => g.id === viewingGoal.id) ?? null : null;

  const visibleGoals =
    filter === 'active' ? activeGoals : filter === 'achieved' ? achievedGoals : goals;

  return (
    <div className="mt-4 sm:mt-6 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>Long-term Goals</h2>
          {goals.length > 0 && (
            <p className="text-xs sm:text-sm tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {formatCurrency(totalSaved)} saved of {formatCurrency(totalTarget)} across {goals.length} {goals.length === 1 ? 'goal' : 'goals'}
            </p>
          )}
        </div>
        <button
          onClick={() => openGoalForm()}
          className="hidden lg:flex h-10 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] transition-all items-center gap-1.5 shadow-sm cursor-pointer"
        >
          + New Goal
        </button>
      </div>

      {goals.length === 0 ? (
        <div
          className="py-6 sm:py-12 px-4 flex flex-col items-center rounded-2xl"
          style={{ border: '1.5px dashed var(--border)', backgroundColor: 'var(--surface)' }}
        >
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center mb-2"
            style={{ backgroundColor: 'var(--surface-2)' }}
          >
            <Target size={22} style={{ color: 'var(--accent-progress)' }} />
          </div>
          <h3 className="text-sm sm:text-base font-bold mb-0.5 text-center" style={{ color: 'var(--text)' }}>
            No goals yet
          </h3>
          <p className="text-xs text-center max-w-xs mb-3" style={{ color: 'var(--text-muted)' }}>
            Set long-term savings goals — emergency fund, travel, education, and track your monthly progress.
          </p>
          <button
            onClick={() => openGoalForm()}
            className="h-10 min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold text-white bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
          >
            + Create First Goal
          </button>
        </div>
      ) : (
        <>
          {/* Quick Status Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter goals by status">
            {([
              { value: 'all', label: `All (${goals.length})` },
              { value: 'active', label: `Active (${activeGoals.length})` },
              { value: 'achieved', label: `Achieved (${achievedGoals.length})` },
            ] as const).map(({ value, label }) => {
              const active = filter === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(value)}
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

          {visibleGoals.length === 0 ? (
            <div className="py-10 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No {filter} goals yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleGoals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} onOpen={setViewingGoal} />
              ))}
            </div>
          )}
        </>
      )}

      <GoalDetailModal goal={liveViewingGoal} onClose={() => setViewingGoal(null)} />
    </div>
  );
}
