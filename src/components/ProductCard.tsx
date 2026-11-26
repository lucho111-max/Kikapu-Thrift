import { Check, Heart, Plus } from 'lucide-react';
import { formatKsh } from '../data/items';
import { ClothingItem } from '../types';
import { ItemImage } from './ItemImage';

interface ProductCardProps {
  item: ClothingItem;
  isSaved: boolean;
  isInBag: boolean;
  onToggleSave: (id: string) => void;
  onToggleBag: (item: ClothingItem) => void;
  onOpenDetail: (item: ClothingItem) => void;
}

export function ProductCard({
  item,
  isSaved,
  isInBag,
  onToggleSave,
  onToggleBag,
  onOpenDetail,
}: ProductCardProps) {
  return (
    <article className="group bg-white rounded-2xl border border-[#E5E4DF] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] bg-[#EFEFEA] overflow-hidden">
        <button
          type="button"
          onClick={() => onOpenDetail(item)}
          className="w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#14532D]"
          aria-label={`View ${item.title}`}
        >
          <ItemImage
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(item.id)}
          aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          className="absolute top-2 right-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/90 backdrop-blur-sm text-[#141413] shadow-sm hover:bg-white active:scale-95 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D]"
        >
          <Heart
            className={`w-5 h-5 ${
              isSaved ? 'fill-[#B91C1C] text-[#B91C1C]' : 'text-[#3F3E3A]'
            }`}
            strokeWidth={1.8}
          />
        </button>
      </div>

      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#6E6D68] truncate">
            <span>Size {item.size}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{item.origin}</span>
          </div>

          <button
            type="button"
            onClick={() => onOpenDetail(item)}
            className="mt-1 text-left w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D]"
          >
            <h3 className="text-[15px] font-semibold text-[#141413] leading-snug line-clamp-1">
              {item.title}
            </h3>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#F1F0EC]">
          <span className="text-[15px] font-bold text-[#141413] tabular-nums whitespace-nowrap">
            {formatKsh(item.priceKsh)}
          </span>

          {item.sold ? (
            <span className="text-xs font-medium text-[#6E6D68] py-2 px-3">Sold</span>
          ) : (
            <button
              type="button"
              onClick={() => onToggleBag(item)}
              className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14532D] ${
                isInBag
                  ? 'bg-[#E8F3EC] text-[#14532D] border border-[#C3DEC9]'
                  : 'bg-[#141413] text-white hover:bg-[#14532D]'
              }`}
            >
              {isInBag ? (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  <span>In Bag</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" strokeWidth={2.25} />
                  <span>Add</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
