import React from 'react';
import { Trophy } from 'lucide-react';
import { formatCurrency } from '../../utils/currency';
import type { Goal, GoalCategory } from '../../types';

export const CAT_EMOJI: Record<GoalCategory, string> = {
  investment: '📈',
  travel: '✈️',
  emergency: '🛡️',
  education: '🎓',
  retirement: '🌅',
  home: '🏠',
  health: '❤️',
  purchase: '🛒',
  other: '⭐',
};

interface GoalCardProps {
  goal: Goal;
  onOpen: (goal: Goal) => void;
}

export function GoalCard({ goal, onOpen }: GoalCardProps) {
  const percent =
    goal.targetAmountPaise === 0
      ? 0
      : Math.min(100, Math.round((goal.savedAmountPaise / goal.targetAmountPaise) * 1000) / 10);

  const remaining = Math.max(0, goal.targetAmountPaise - goal.savedAmountPaise);
  const accentLight = `${goal.color}18`;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(goal)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(goal);
        }
      }}
      aria-label={`View details for ${goal.name}`}
      className="rounded-2xl overflow-hidden flex flex-col cursor-pointer select-none transition-shadow hover:shadow-md"
      style={{ border: `1.5px solid ${goal.color}50`, backgroundColor: 'var(--surface)' }}
    >
      {/* Header stripe */}
      <div className="px-4 py-3 flex items-start justify-between gap-2" style={{ backgroundColor: accentLight }}>
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-2xl flex-shrink-0">{CAT_EMOJI[goal.category]}</span>
          <div className="min-w-0">
            <h3 className="font-bold text-sm truncate" style={{ color: goal.color }}>
              {goal.name}
            </h3>
            {goal.description && (
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                {goal.description}
              </p>
            )}
          </div>
        </div>
        {goal.achieved && (
          <span
            className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-white"
            style={{ backgroundColor: goal.color }}
          >
            <Trophy size={11} /> Achieved
          </span>
        )}
      </div>

      {/* Progress section */}
      <div className="px-4 py-3.5">
        <div className="flex items-end justify-between gap-2 mb-2">
          <div className="min-w-0">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Saved
            </p>
            <p className="text-xl font-bold tabular-nums break-words" style={{ color: goal.color }}>
              {formatCurrency(goal.savedAmountPaise)}
            </p>
          </div>
          <div className="text-right min-w-0">
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Target
            </p>
            <p className="text-base font-semibold tabular-nums break-words" style={{ color: 'var(--text)' }}>
              {formatCurrency(goal.targetAmountPaise)}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2.5 rounded-full overflow-hidden mb-1.5" style={{ backgroundColor: 'var(--bar-track)' }}>
          <div
            className="h-full rounded-full progress-bar-fill"
            style={{ width: `${percent}%`, backgroundColor: goal.color }}
          />
        </div>
        <div className="flex justify-between text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
          <span className="font-semibold" style={{ color: goal.color }}>
            {percent}%
          </span>
          {remaining > 0 ? (
            <span>{formatCurrency(remaining)} to go</span>
          ) : (
            <span className="text-emerald-600 font-semibold">Goal reached!</span>
          )}
        </div>
      </div>
    </div>
  );
}
