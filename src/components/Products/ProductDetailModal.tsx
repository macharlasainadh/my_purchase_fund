import React from 'react';
import {
  ArrowRightLeft,
  Calendar,
  Edit2,
  ExternalLink,
  PlusCircle,
  ShoppingCart,
  Tag,
  Trash2,
} from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { useModalStore } from '../../store/useModalStore';
import { usePurchaseStore } from '../../store/usePurchaseStore';
import { formatCurrency } from '../../utils/currency';
import { getFundingPercent, getFundingStatus } from '../../utils/allocation';
import { formatDateSafe, isPastDate } from '../../utils/date';
import { sanitizeUrl } from '../../utils/url';

export function ProductDetailModal() {
  const {
    productDetailTarget,
    closeProductDetail,
    openAddMoney,
    openMoveMoney,
    openProductForm,
    openPurchaseModal,
  } = useModalStore();
  const products = usePurchaseStore((state) => state.products);
  const deleteProduct = usePurchaseStore((state) => state.deleteProduct);

  const product = productDetailTarget
    ? products.find((p) => p.id === productDetailTarget.id) ?? null
    : null;

  if (!product) return null;

  const fundingStatus = getFundingStatus(product.allocatedPaise, product.pricePaise);
  const fundingPercent = getFundingPercent(product.allocatedPaise, product.pricePaise);
  const remainingPaise = Math.max(0, product.pricePaise - product.allocatedPaise);
  const excessPaise = Math.max(0, product.allocatedPaise - product.pricePaise);
  const isOverdue = Boolean(
    product.targetDate &&
      isPastDate(product.targetDate) &&
      fundingStatus !== 'fully_funded' &&
      fundingStatus !== 'overfunded',
  );
  const isFunded = fundingStatus === 'fully_funded' || fundingStatus === 'overfunded';

  return (
    <Modal isOpen={Boolean(product)} onClose={closeProductDetail} title={product.name} size="md" isConfirmation>
      <div className="flex flex-col gap-4">
        {product.imageUrl && (
          <div className="h-48 rounded-xl overflow-hidden">
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="priority" priority={product.priority} />
          {product.category && (
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium"
              style={{ backgroundColor: 'var(--surface-3)', color: 'var(--text-muted)' }}
            >
              <Tag size={11} />
              {product.category}
            </span>
          )}
        </div>

        {/* Funding summary */}
        <div
          className="rounded-xl p-3.5 flex flex-col gap-3"
          style={{ backgroundColor: 'var(--surface-2)', border: '1px solid var(--border)' }}
        >
          <div className="grid grid-cols-3 gap-2">
            <div className="min-w-0">
              <p className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>Target</p>
              <p className="text-sm sm:text-base font-bold tabular-nums break-words mt-0.5" style={{ color: 'var(--text)' }}>
                {formatCurrency(product.pricePaise)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>Allocated</p>
              <p className="text-sm sm:text-base font-bold tabular-nums break-words mt-0.5" style={{ color: 'var(--accent-allocated)' }}>
                {formatCurrency(product.allocatedPaise)}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                {excessPaise > 0 ? 'Excess' : 'Remaining'}
              </p>
              <p
                className="text-sm sm:text-base font-bold tabular-nums break-words mt-0.5"
                style={{ color: isFunded ? 'var(--accent-free)' : 'var(--text)' }}
              >
                {excessPaise > 0
                  ? `+${formatCurrency(excessPaise)}`
                  : remainingPaise > 0
                    ? formatCurrency(remainingPaise)
                    : 'Ready!'}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span style={{ color: 'var(--text-muted)' }}>Funding progress</span>
              <span
                className="font-bold tabular-nums"
                style={{ color: fundingPercent >= 100 ? 'var(--accent-free)' : 'var(--accent-allocated)' }}
              >
                {Math.min(fundingPercent, 100).toFixed(1)}%
              </span>
            </div>
            <ProgressBar allocatedPaise={product.allocatedPaise} pricePaise={product.pricePaise} height="md" />
          </div>
        </div>

        {/* Target Date */}
        {product.targetDate && (
          <div
            className="flex items-center gap-2 text-xs font-medium"
            style={{ color: isOverdue ? 'var(--priority-critical-text)' : 'var(--text-muted)' }}
          >
            <Calendar size={14} className="flex-shrink-0" />
            <span>Target: {formatDateSafe(product.targetDate, 'MMM d, yyyy')}</span>
            {isOverdue && <span className="font-bold">· Overdue</span>}
          </div>
        )}

        {/* Full Notes */}
        {product.notes && (
          <div
            className="rounded-xl p-3 text-xs leading-relaxed whitespace-pre-wrap"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)' }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider mb-1" style={{ color: 'var(--text-muted)' }}>
              Notes
            </p>
            {product.notes}
          </div>
        )}

        {/* All Shopping Links */}
        {product.links.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              Links
            </p>
            <div className="flex flex-wrap gap-2">
              {product.links.map((link) => (
                <a
                  key={link.id}
                  href={sanitizeUrl(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-opacity hover:opacity-80"
                  style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)' }}
                >
                  <ExternalLink size={12} />
                  <span>{link.label}</span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
          {isFunded ? (
            <button
              type="button"
              onClick={() => { closeProductDetail(); openPurchaseModal(product); }}
              className="flex-1 min-h-[42px] px-3 rounded-xl text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-600 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ShoppingCart size={15} />
              <span>Mark Purchased</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => { closeProductDetail(); openAddMoney(product); }}
              className="flex-1 min-h-[42px] px-3 rounded-xl text-xs font-bold text-white bg-sky-500 hover:bg-sky-600 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <PlusCircle size={15} />
              <span>Add Money</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => { closeProductDetail(); openMoveMoney(product); }}
            className="min-h-[42px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            <ArrowRightLeft size={14} />
            <span>Move</span>
          </button>

          <button
            type="button"
            onClick={() => { closeProductDetail(); openProductForm(product); }}
            className="min-h-[42px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: 'var(--surface-2)', color: 'var(--text)', border: '1px solid var(--border)' }}
          >
            <Edit2 size={14} />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => { closeProductDetail(); deleteProduct(product.id); }}
            aria-label="Delete product"
            className="min-h-[42px] px-3 rounded-xl text-xs font-semibold text-rose-500 hover:bg-rose-500/10 flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 size={14} />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </Modal>
  );
}
