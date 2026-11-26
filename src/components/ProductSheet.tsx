import { useState } from 'react';
import { Check, Heart, Ruler, ShieldCheck, Trash2, X } from 'lucide-react';
import { formatKsh } from '../data/items';
import { ClothingItem } from '../types';
import { ItemImage } from './ItemImage';

interface ProductSheetProps {
  item: ClothingItem | null;
  isSaved: boolean;
  isInBag: boolean;
  currentUserId: string | null;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onAddToBag: (item: ClothingItem) => void;
  onGoToBag: () => void;
  onDeleteItem: (itemId: string) => Promise<void>;
}

export function ProductSheet({
  item,
  isSaved,
  isInBag,
  currentUserId,
  onClose,
  onToggleSave,
  onAddToBag,
  onGoToBag,
  onDeleteItem,
}: ProductSheetProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!item) return null;

  const isOwner = Boolean(currentUserId && item.sellerId === currentUserId);

  async function handleConfirmDelete() {
    if (!item) return;
    setIsDeleting(true);
    try {
      await onDeleteItem(item.id);
      setConfirmDelete(false);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sheet-item-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-2xl bg-white rounded-t-3xl md:rounded-3xl overflow-hidden max-h-[90vh] flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:hidden pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-10 h-1.5 bg-[#D4D3CE] rounded-full" />
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-b border-[#EFEFEA] shrink-0">
          <span className="text-xs font-medium text-[#6E6D68]">
            {item.category} · 1-of-1 Piece
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close item details"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-full text-[#575651] hover:bg-[#F7F7F5] hover:text-[#141413] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2">
            <div className="aspect-[4/3] md:aspect-auto md:h-full bg-[#EFEFEA]">
              <ItemImage
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="p-5 sm:p-6 flex flex-col justify-between gap-5">
              <div>
                <p className="text-xs text-[#6E6D68]">
                  Size {item.size} · {item.origin}
                </p>
                <h2
                  id="sheet-item-title"
                  className="font-display text-2xl font-bold text-[#141413] mt-1 leading-tight"
                >
                  {item.title}
                </h2>
                <p className="text-2xl font-bold text-[#14532D] tabular-nums mt-2">
                  {formatKsh(item.priceKsh)}
                </p>

                <p className="text-sm text-[#45443F] leading-relaxed mt-4">
                  {item.description}
                </p>

                <div className="mt-5 pt-4 border-t border-[#EFEFEA] space-y-2.5 text-sm text-[#3F3E3A]">
                  <div className="flex items-center gap-2.5">
                    <Ruler className="w-4 h-4 text-[#6E6D68] shrink-0" />
                    <span>{item.measurements}</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-[#14532D] shrink-0" />
                    <span>{item.condition}</span>
                  </div>
                </div>

                {isOwner && !item.sold && (
                  <div className="mt-5 pt-4 border-t border-[#EFEFEA]">
                    {confirmDelete ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={handleConfirmDelete}
                          className="min-h-[44px] px-4 rounded-xl bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] cursor-pointer disabled:opacity-60"
                        >
                          {isDeleting ? 'Removing...' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(false)}
                          className="min-h-[44px] px-4 rounded-xl border border-[#D4D3CE] text-xs font-medium text-[#3F3E3A] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(true)}
                        className="min-h-[44px] px-3.5 rounded-xl border border-[#E5E4DF] text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove My Listing</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="p-4 sm:px-6 border-t border-[#EFEFEA] bg-white flex items-center gap-3 shrink-0 pb-safe">
          <button
            type="button"
            onClick={() => onToggleSave(item.id)}
            aria-label={isSaved ? 'Remove from saved' : 'Save item'}
            className="min-h-[48px] min-w-[48px] px-3.5 rounded-xl border border-[#D4D3CE] flex items-center justify-center text-[#141413] hover:bg-[#F7F7F5] active:scale-95 transition-all cursor-pointer"
          >
            <Heart
              className={`w-5 h-5 ${
                isSaved ? 'fill-[#B91C1C] text-[#B91C1C]' : 'text-[#3F3E3A]'
              }`}
            />
          </button>

          {item.sold ? (
            <button
              type="button"
              disabled
              className="flex-1 min-h-[48px] rounded-xl bg-[#EFEFEA] text-[#6E6D68] text-sm font-semibold cursor-not-allowed"
            >
              Sold Out
            </button>
          ) : isInBag ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToBag();
              }}
              className="flex-1 min-h-[48px] rounded-xl bg-[#14532D] text-white text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#114425] active:scale-[0.98] transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>In Bag — Proceed to Checkout</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onAddToBag(item)}
              className="flex-1 min-h-[48px] rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#114425] active:scale-[0.98] transition-all cursor-pointer"
            >
              Add to Bag — {formatKsh(item.priceKsh)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
