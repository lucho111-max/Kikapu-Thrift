import { ChangeEvent, FormEvent, useState } from 'react';
import { Upload } from 'lucide-react';
import { CATEGORIES } from '../data/items';
import { ClothingItem, ClothingSize } from '../types';

interface SellFormProps {
  onAddItem: (item: ClothingItem) => void;
}

const SIZES: ClothingSize[] = ['S', 'M', 'L', 'XL', 'Free', 'EU 41', 'EU 42'];

const SAMPLE_PREVIEWS: Record<Exclude<ClothingItem['category'], never>, string> = {
  Jackets: '/src/assets/images/mtumba_denim_jacket_1795686003899.jpg',
  'Shirts & Knits': '/src/assets/images/mtumba_corduroy_shirt_1795686002911.jpg',
  Trousers: '/src/assets/images/mtumba_cargo_trousers_1795686003161.jpg',
  Dresses: '/src/assets/images/mtumba_wrap_dress_1795686004246.jpg',
  'Kicks & Bags': '/src/assets/images/mtumba_leather_tote_1795686005069.jpg',
};

export function SellForm({ onAddItem }: SellFormProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ClothingItem['category']>('Jackets');
  const [size, setSize] = useState<ClothingSize>('M');
  const [priceKsh, setPriceKsh] = useState('950');
  const [origin, setOrigin] = useState('Toi Market');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [error, setError] = useState('');

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const numericPrice = Number(priceKsh);
    if (!title.trim()) {
      setError('Enter the clothing item name.');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 100) {
      setError('Enter a valid price in KSh (minimum KSh 100).');
      return;
    }

    setError('');
    const newItem: ClothingItem = {
      id: `kkp-${Date.now()}`,
      title: title.trim(),
      category,
      size,
      priceKsh: Math.round(numericPrice),
      condition: 'Grade A · Seller listed',
      origin: origin.trim() || 'Nairobi',
      measurements: `Standard ${size} fit`,
      description:
        description.trim() ||
        'Pre-loved mtumba piece in clean wearable condition, ready for same-day Nairobi dispatch.',
      image: imagePreview || SAMPLE_PREVIEWS[category],
      isNewDrop: true,
    };

    onAddItem(newItem);
  }

  return (
    <section className="max-w-xl mx-auto py-6 sm:py-8 px-4 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141413]">
          List a Mtumba Piece
        </h1>
        <p className="text-sm text-[#575651] mt-1">
          Post your clean thrift find in KSh and publish straight to today&apos;s rack.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#E5E4DF] p-5 sm:p-6 space-y-4"
      >
        <div>
          <label htmlFor="sell-title" className="text-xs font-semibold text-[#3F3E3A] block mb-1">
            Item Title
          </label>
          <input
            id="sell-title"
            type="text"
            placeholder="e.g. Vintage Brown Bomber Jacket"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D4D3CE] text-sm focus:outline-none focus:border-[#14532D]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="sell-category"
              className="text-xs font-semibold text-[#3F3E3A] block mb-1"
            >
              Category
            </label>
            <select
              id="sell-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ClothingItem['category'])}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#D4D3CE] bg-white text-sm focus:outline-none focus:border-[#14532D]"
            >
              {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sell-size" className="text-xs font-semibold text-[#3F3E3A] block mb-1">
              Size
            </label>
            <select
              id="sell-size"
              value={size}
              onChange={(e) => setSize(e.target.value as ClothingSize)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#D4D3CE] bg-white text-sm focus:outline-none focus:border-[#14532D]"
            >
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="sell-price" className="text-xs font-semibold text-[#3F3E3A] block mb-1">
              Price (KSh)
            </label>
            <input
              id="sell-price"
              type="number"
              min={100}
              step={50}
              value={priceKsh}
              onChange={(e) => setPriceKsh(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D4D3CE] text-sm tabular-nums focus:outline-none focus:border-[#14532D]"
            />
          </div>

          <div>
            <label
              htmlFor="sell-origin"
              className="text-xs font-semibold text-[#3F3E3A] block mb-1"
            >
              Stall / Estate
            </label>
            <input
              id="sell-origin"
              type="text"
              placeholder="e.g. Gikomba · Stall 4"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D4D3CE] text-sm focus:outline-none focus:border-[#14532D]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="sell-description"
            className="text-xs font-semibold text-[#3F3E3A] block mb-1"
          >
            Condition & Fit Notes
          </label>
          <textarea
            id="sell-description"
            rows={2}
            placeholder="Mention fabric feel, fit, or any minor wear..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-[#D4D3CE] text-sm focus:outline-none focus:border-[#14532D]"
          />
        </div>

        <div>
          <span className="text-xs font-semibold text-[#3F3E3A] block mb-1">
            Photo (Optional)
          </span>
          <label className="min-h-[56px] px-4 py-3 rounded-xl border border-dashed border-[#C7C6C0] bg-[#FAF9F6] flex items-center justify-center gap-2 text-xs font-medium text-[#575651] hover:border-[#14532D] cursor-pointer">
            <Upload className="w-4 h-4" />
            <span>{imagePreview ? 'Photo attached — tap to change' : 'Upload item photo'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        </div>

        {error && (
          <p className="text-xs font-medium text-[#B91C1C]" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#114425] active:scale-[0.98] transition-all cursor-pointer"
        >
          Publish Item to Shop
        </button>
      </form>
    </section>
  );
}
