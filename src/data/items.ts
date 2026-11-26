import { ClothingItem } from '../types';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_mtumba_rack_1795686002872.jpg';

export const INITIAL_ITEMS: ClothingItem[] = [
  {
    id: 'kkp-101',
    title: 'Indigo Trucker Denim Jacket',
    category: 'Jackets',
    size: 'M',
    priceKsh: 1450,
    condition: 'Grade A · Freshly steamed',
    origin: 'Gikomba · Bale 04',
    measurements: 'Chest 42" · Length 25"',
    description:
      'Classic medium-wash cotton denim jacket with copper rivets and zero fraying. Softly broken in from first-selection US bale.',
    image: '/src/assets/images/mtumba_denim_jacket_1795686003899.jpg',
    isNewDrop: true,
  },
  {
    id: 'kkp-102',
    title: 'Olive Corduroy Overshirt',
    category: 'Shirts & Knits',
    size: 'L',
    priceKsh: 950,
    condition: 'Grade A · Clean hardware',
    origin: 'Toi Market · Stall 19',
    measurements: 'Chest 44" · Length 28"',
    description:
      'Heavyweight forest green ribbed corduroy shirt jacket with twin flap chest pockets. Great for Nairobi evening chills.',
    image: '/src/assets/images/mtumba_corduroy_shirt_1795686002911.jpg',
    isNewDrop: true,
  },
  {
    id: 'kkp-103',
    title: 'Khaki Carpenter Trousers',
    category: 'Trousers',
    size: 'M',
    priceKsh: 1100,
    condition: 'Grade A · Strong canvas',
    origin: 'Gikomba · Bale 11',
    measurements: 'Waist 32" · Inseam 31"',
    description:
      'Relaxed-fit workwear canvas trousers in warm sand khaki with utility hammer loop and double-stitched pockets.',
    image: '/src/assets/images/mtumba_cargo_trousers_1795686003161.jpg',
    isNewDrop: true,
  },
  {
    id: 'kkp-104',
    title: 'Botanical Midi Wrap Dress',
    category: 'Dresses',
    size: 'S',
    priceKsh: 850,
    condition: 'Grade A · Like new',
    origin: 'Adams Arcade · Rack 02',
    measurements: 'Bust 34" · Length 45"',
    description:
      'Breathable viscose midi wrap dress with puff sleeves and adjustable waist tie in terracotta floral tones.',
    image: '/src/assets/images/mtumba_wrap_dress_1795686004246.jpg',
    isNewDrop: true,
  },
  {
    id: 'kkp-105',
    title: '90s Colorblock Track Windbreaker',
    category: 'Jackets',
    size: 'L',
    priceKsh: 1300,
    condition: 'Grade A · Smooth zip',
    origin: 'Ngara Thrift · Row 05',
    measurements: 'Chest 46" · Length 27"',
    description:
      'Lightweight navy and cream nylon shell with breathable mesh lining and ribbed cuffs. Crisp vintage embroidery.',
    image: '/src/assets/images/mtumba_windbreaker_1795686003682.jpg',
  },
  {
    id: 'kkp-106',
    title: 'Cognac Genuine Leather Tote',
    category: 'Kicks & Bags',
    size: 'Free',
    priceKsh: 1850,
    condition: 'Grade A · Conditioned leather',
    origin: 'Toi Market · Stall 07',
    measurements: 'Width 15" · Height 12"',
    description:
      'Supple full-grain brown leather shoulder tote with brass buckle straps, zippered top, and clean cotton interior.',
    image: '/src/assets/images/mtumba_leather_tote_1795686005069.jpg',
  },
  {
    id: 'kkp-107',
    title: 'Oatmeal Cable-Knit Sweater',
    category: 'Shirts & Knits',
    size: 'M',
    priceKsh: 900,
    condition: 'Grade A · Zero pilling',
    origin: 'Kenyatta Market · Stall 12',
    measurements: 'Chest 41" · Length 26"',
    description:
      'Chunky 100% cotton fisherman cable-knit crewneck in natural oatmeal. Heavy drape and spotless ribbed trim.',
    image: '/src/assets/images/mtumba_knit_sweater_1795686005200.jpg',
  },
  {
    id: 'kkp-108',
    title: 'Forest Suede Court Sneakers',
    category: 'Kicks & Bags',
    size: 'EU 42',
    priceKsh: 2200,
    condition: 'Camera-ready · Clean soles',
    origin: 'Gikomba · Shoe Row 03',
    measurements: 'EU 42 · UK 8 · 27cm',
    description:
      'Pre-loved white leather low-top court trainers with forest green suede overlays and gum outsole. Disinfected and laced.',
    image: '/src/assets/images/mtumba_sneakers_1795686005812.jpg',
  },
];

export const CATEGORIES: Array<
  'All' | 'Jackets' | 'Shirts & Knits' | 'Trousers' | 'Dresses' | 'Kicks & Bags'
> = ['All', 'Jackets', 'Shirts & Knits', 'Trousers', 'Dresses', 'Kicks & Bags'];

export function formatKsh(amount: number): string {
  return `KSh ${amount.toLocaleString('en-KE')}`;
}
