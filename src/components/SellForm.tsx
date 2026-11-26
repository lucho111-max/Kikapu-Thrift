import { ChangeEvent, FormEvent, useState } from 'react';
import { LogIn, Upload } from 'lucide-react';
import { CATEGORIES } from '../data/items';
import { ClothingItem, ClothingSize } from '../types';

interface SellFormProps {
  isSignedIn: boolean;
  isSigningIn: boolean;
  onSignIn: () => Promise<boolean>;
  onAddItem: (item: ClothingItem) => Promise<void>;
}

const SIZES: ClothingSize[] = ['S', 'M', 'L', 'XL', 'Free', 'EU 41', 'EU 42'];

const SAMPLE_PREVIEWS: Record<ClothingItem['category'], string> = {
  Jackets: '/src/assets/images/mtumba_denim_jacket_1795686003899.jpg',
  'Shirts & Knits': '/src/assets/images/mtumba_corduroy_shirt_1795686002911.jpg',
  Trousers: '/src/assets/images/mtumba_cargo_trousers_1795686003161.jpg',
  Dresses: '/src/assets/images/mtumba_wrap_dress_1795686004246.jpg',
  'Kicks & Bags': '/src/assets/images/mtumba_leather_tote_1795686005069.jpg',
};

function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        const maxWidth = 720;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.readAsDataURL(file);
  });
}

export function SellForm({
  isSignedIn,
  isSigningIn,
  onSignIn,
  onAddItem,
}: SellFormProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ClothingItem['category']>('Jackets');
  const [size, setSize] = useState<ClothingSize>('M');
  const [priceKsh, setPriceKsh] = useState('950');
  const [origin, setOrigin] = useState('Toi Market');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [error, setError] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file);
      setImagePreview(compressed);
      setError('');
    } catch {
      setError('Could not process that image. Please choose another photo.');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numericPrice = Number(priceKsh);
    if (trimmedTitle.length < 2) {
      setError('Enter an item name (at least 2 characters).');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 100 || numericPrice > 500000) {
      setError('Enter a valid price between KSh 100 and KSh 500,000.');
      return;
    }

    if (!isSignedIn) {
      const signedInOk = await onSignIn();
      if (!signedInOk) {
        setError('Sign in with Google to publish your listing to the online store.');
        return;
      }
    }

    setError('');
    setIsPublishing(true);
    try {
      const newItem: ClothingItem = {
        id: `kkp-${Date.now()}`,
        title: trimmedTitle,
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
        status: 'available',
        sold: false,
      };

      await onAddItem(newItem);
      setTitle('');
      setDescription('');
      setImagePreview('');
    } catch {
      setError('Failed to save your listing online. Please try again.');
    } finally {
      setIsPublishing(false);
    }
  }

  return (
    <section className="max-w-xl mx-auto py-6 sm:py-8 px-4 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141413]">
          List a Mtumba Piece
        </h1>
        <p className="text-sm text-[#575651] mt-1">
          Post your clean thrift find in KSh directly to the live online catalog.
        </p>
      </div>

      {!isSignedIn && (
        <div className="mb-4 bg-white rounded-2xl border border-[#E5E4DF] p-4 flex items-center justify-between gap-4">
          <p className="text-xs sm:text-sm text-[#3F3E3A]">
            Sign in with Google to publish items to the live database.
          </p>
          <button
            type="button"
            disabled={isSigningIn}
            onClick={() => void onSignIn()}
            className="min-h-[44px] px-4 rounded-xl bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" />
            <span>{isSigningIn ? 'Signing in...' : 'Sign in'}</span>
          </button>
        </div>
      )}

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
            maxLength={100}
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
              max={500000}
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
              maxLength={60}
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
            maxLength={500}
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
          disabled={isPublishing || isSigningIn}
          className="w-full min-h-[48px] rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#114425] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
        >
          {isPublishing
            ? 'Saving to Store...'
            : isSignedIn
            ? 'Publish Item to Shop'
            : 'Sign in & Publish Item'}
        </button>
      </form>
    </section>
  );
}
