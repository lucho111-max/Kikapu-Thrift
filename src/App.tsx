/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { ArrowRight, Heart, LogIn, LogOut, Search, X } from 'lucide-react';
import { BagView } from './components/BagView';
import { BottomTabBar } from './components/BottomTabBar';
import { Header } from './components/Header';
import { ItemImage } from './components/ItemImage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProductCard } from './components/ProductCard';
import { ProductSheet } from './components/ProductSheet';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SellForm } from './components/SellForm';
import { CATEGORIES, HERO_BANNER_IMAGE, INITIAL_ITEMS, formatKsh } from './data/items';
import { auth, googleProvider } from './firebase';
import {
  deleteItemFromDb,
  fetchPublicItemsOnce,
  placeOrderInDb,
  publishItemToDb,
  seedInitialCatalogIfEmpty,
  setBagItemInDb,
  setSavedItemInDb,
  subscribeToPublicItems,
  subscribeToUserIds,
  subscribeToUserOrders,
} from './services/storeService';
import {
  ActiveTab,
  Category,
  ClothingItem,
  ClothingSize,
  OrderConfirmation,
  StoredOrder,
} from './types';

type SortOption = 'featured' | 'under_1200' | 'price_asc';
type SizeFilter = 'All' | ClothingSize;

const SIZE_FILTERS: SizeFilter[] = ['All', 'S', 'M', 'L', 'XL', 'Free', 'EU 42'];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [items, setItems] = useState<ClothingItem[]>(INITIAL_ITEMS);
  const [isCatalogLoading, setIsCatalogLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('shop');
  const [selectedCategory, setSelectedCategory] = useState<Category>('All');
  const [selectedSize, setSelectedSize] = useState<SizeFilter>('All');
  const [showNewDropOnly, setShowNewDropOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [bagIds, setBagIds] = useState<string[]>([]);
  const [pastOrders, setPastOrders] = useState<StoredOrder[]>([]);
  const [selectedItem, setSelectedItem] = useState<ClothingItem | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  function triggerToast(message: string) {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2800);
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady) return;

    if (!user) {
      let cancelled = false;
      fetchPublicItemsOnce()
        .then((publicItems) => {
          if (!cancelled && publicItems.length > 0) {
            setItems(publicItems);
          }
        })
        .catch(() => {
          // Keep INITIAL_ITEMS preview if offline or unseeded
        })
        .finally(() => {
          if (!cancelled) setIsCatalogLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }

    let isMounted = true;
    void seedInitialCatalogIfEmpty(user.uid).catch(() => {
      // Handled by structured Firestore logger
    });

    const unsubItems = subscribeToPublicItems(
      (liveItems) => {
        if (!isMounted) return;
        setItems(liveItems.length > 0 ? liveItems : INITIAL_ITEMS);
        setIsCatalogLoading(false);
      },
      () => {
        if (isMounted) setIsCatalogLoading(false);
      },
    );

    const unsubSaved = subscribeToUserIds(
      user.uid,
      'saved',
      (ids) => {
        if (isMounted) setSavedIds(ids);
      },
      () => {},
    );

    const unsubBag = subscribeToUserIds(
      user.uid,
      'bag',
      (ids) => {
        if (isMounted) setBagIds(ids);
      },
      () => {},
    );

    const unsubOrders = subscribeToUserOrders(
      user.uid,
      (orders) => {
        if (isMounted) setPastOrders(orders);
      },
      () => {},
    );

    return () => {
      isMounted = false;
      unsubItems();
      unsubSaved();
      unsubBag();
      unsubOrders();
    };
  }, [authReady, user]);

  async function handleSignIn(): Promise<boolean> {
    if (isSigningIn) return false;
    setIsSigningIn(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user) {
        triggerToast(`Signed in as ${result.user.displayName ?? result.user.email ?? 'Member'}`);
        return true;
      }
      return false;
    } catch {
      triggerToast('Sign-in cancelled or blocked by popup blocker.');
      return false;
    } finally {
      setIsSigningIn(false);
    }
  }

  async function handleSignOut() {
    await signOut(auth);
    setSavedIds([]);
    setBagIds([]);
    setPastOrders([]);
    setLastOrder(null);
    triggerToast('Signed out');
  }

  function handleNavigate(tab: ActiveTab, newDropOnly = false) {
    setActiveTab(tab);
    if (tab === 'shop') {
      setShowNewDropOnly(newDropOnly);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleToggleSave(id: string) {
    const currentlySaved = savedIds.includes(id);
    if (!user) {
      setSavedIds((prev) =>
        currentlySaved ? prev.filter((itemId) => itemId !== id) : [...prev, id],
      );
      triggerToast(currentlySaved ? 'Removed from saved' : 'Saved locally — sign in to sync');
      return;
    }
    await setSavedItemInDb(user.uid, id, !currentlySaved);
  }

  async function handleToggleBag(item: ClothingItem) {
    if (item.sold) return;
    const currentlyInBag = bagIds.includes(item.id);
    if (!user) {
      setBagIds((prev) => {
        if (currentlyInBag) return prev.filter((id) => id !== item.id);
        triggerToast(`Added ${item.title} (${formatKsh(item.priceKsh)})`);
        return [...prev, item.id];
      });
      return;
    }
    await setBagItemInDb(user.uid, item.id, !currentlyInBag);
    if (!currentlyInBag) {
      triggerToast(`Added ${item.title} (${formatKsh(item.priceKsh)})`);
    }
  }

  async function handleAddToBag(item: ClothingItem) {
    if (item.sold || bagIds.includes(item.id)) return;
    if (!user) {
      setBagIds((prev) => [...prev, item.id]);
      triggerToast(`Added ${item.title} to your bag`);
      return;
    }
    await setBagItemInDb(user.uid, item.id, true);
    triggerToast(`Added ${item.title} to your bag`);
  }

  async function handleRemoveFromBag(id: string) {
    if (!user) {
      setBagIds((prev) => prev.filter((itemId) => itemId !== id));
      return;
    }
    await setBagItemInDb(user.uid, id, false);
  }

  async function handleCompleteOrder(order: OrderConfirmation) {
    if (!user) return;
    await placeOrderInDb(order, user.uid);
    setLastOrder(order);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handlePublishItem(newItem: ClothingItem) {
    const currentUser = auth.currentUser;
    if (!currentUser) return;
    await publishItemToDb(newItem, currentUser.uid);
    setActiveTab('shop');
    setSelectedCategory('All');
    setSelectedSize('All');
    setShowNewDropOnly(false);
    triggerToast(`${newItem.title} listed for ${formatKsh(newItem.priceKsh)}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDeleteItem(itemId: string) {
    await deleteItemFromDb(itemId);
    triggerToast('Listing removed from store');
  }

  const filteredItems = useMemo(() => {
    const queryText = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (showNewDropOnly && !item.isNewDrop) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (selectedSize !== 'All' && item.size !== selectedSize) return false;
      if (sortBy === 'under_1200' && item.priceKsh > 1200) return false;
      if (queryText) {
        const haystack = `${item.title} ${item.category} ${item.origin} ${item.size}`.toLowerCase();
        if (!haystack.includes(queryText)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.priceKsh - b.priceKsh);
    }
    return list;
  }, [items, selectedCategory, selectedSize, showNewDropOnly, searchQuery, sortBy]);

  const savedItems = useMemo(
    () => items.filter((item) => savedIds.includes(item.id)),
    [items, savedIds],
  );

  const bagItems = useMemo(
    () => items.filter((item) => bagIds.includes(item.id) && !item.sold),
    [items, bagIds],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7F5] text-[#141413] pb-20 md:pb-0">
      <Header
        activeTab={activeTab}
        showNewDropOnly={showNewDropOnly}
        onNavigate={handleNavigate}
        bagCount={bagItems.length}
        savedCount={savedItems.length}
      />

      <main className="flex-1">
        {activeTab === 'shop' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-12 space-y-6 sm:space-y-8">
            <div className="bg-white rounded-2xl border border-[#E5E4DF] px-4 py-2.5 flex items-center justify-between gap-2.5 flex-wrap sm:flex-nowrap">
              <p className="text-xs sm:text-sm text-[#575651] truncate min-w-0 flex-1">
                {user
                  ? `Signed in as ${user.displayName ?? user.email} · Online store synced`
                  : 'Sign in with Google to save favorites, post items, and track orders online.'}
              </p>
              <div className="flex items-center gap-2 shrink-0">
                <PWAInstallButton />
                {user ? (
                  <button
                    type="button"
                    onClick={() => void handleSignOut()}
                    className="min-h-[40px] px-3.5 rounded-xl border border-[#E5E4DF] text-xs font-semibold text-[#141413] hover:bg-[#F7F7F5] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => void handleSignIn()}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#14532D] text-white text-xs font-semibold hover:bg-[#114425] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
                  </button>
                )}
              </div>
            </div>

            <section className="bg-white rounded-3xl border border-[#E5E4DF] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-5 order-2 lg:order-1">
                <div>
                  <p className="text-xs font-medium text-[#575651]">
                    Nairobi Curated Bale · Prices in KSh
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#141413] tracking-tight leading-[1.1] mt-2 [text-wrap:balance]">
                    Clean mtumba finds, ready to wear.
                  </h1>
                  <p className="text-sm sm:text-[15px] text-[#575651] leading-relaxed mt-3 max-w-md">
                    Hand-picked 1-of-1 denim, jackets, and everyday pieces from Gikomba and Toi
                    Market. Washed, steamed, and delivered via M-Pesa.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewDropOnly(true);
                      setSelectedCategory('All');
                      setSelectedSize('All');
                      document.getElementById('catalog-grid')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#14532D] text-white text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#114425] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <span>Browse New Bale</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('sell')}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D4D3CE] text-sm font-medium text-[#141413] hover:bg-[#F7F7F5] transition-colors cursor-pointer"
                  >
                    Sell a Piece
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[320px] bg-[#EFEFEA] order-1 lg:order-2">
                <ItemImage
                  src={HERO_BANNER_IMAGE}
                  alt="Curated wooden rack of vintage denim jackets and olive overshirts"
                  className="w-full h-full object-cover"
                />
              </div>
            </section>

            <section id="catalog-grid" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#6E6D68] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    aria-label="Search mtumba clothes"
                    placeholder="Search jackets, corduroy, size M, Gikomba..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full min-h-[44px] pl-10 pr-9 rounded-xl border border-[#E5E4DF] bg-white text-sm text-[#141413] placeholder:text-[#8C8B85] focus:outline-none focus:border-[#14532D]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[32px] min-w-[32px] flex items-center justify-center text-[#6E6D68] hover:text-[#141413] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <label htmlFor="size-select" className="text-xs font-medium text-[#6E6D68] shrink-0">
                    Size:
                  </label>
                  <select
                    id="size-select"
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value as SizeFilter)}
                    className="min-h-[44px] px-3 rounded-xl border border-[#E5E4DF] bg-white text-xs sm:text-sm font-medium text-[#141413] focus:outline-none focus:border-[#14532D] cursor-pointer"
                  >
                    {SIZE_FILTERS.map((sizeOpt) => (
                      <option key={sizeOpt} value={sizeOpt}>
                        {sizeOpt === 'All' ? 'All Sizes' : sizeOpt}
                      </option>
                    ))}
                  </select>

                  <label htmlFor="sort-select" className="text-xs font-medium text-[#6E6D68] shrink-0 ml-1">
                    Sort:
                  </label>
                  <select
                    id="sort-select"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="min-h-[44px] px-3 rounded-xl border border-[#E5E4DF] bg-white text-xs sm:text-sm font-medium text-[#141413] focus:outline-none focus:border-[#14532D] cursor-pointer"
                  >
                    <option value="featured">Featured Drops</option>
                    <option value="under_1200">Under KSh 1,200</option>
                    <option value="price_asc">Price: Low to High</option>
                  </select>
                </div>
              </div>

              <div
                className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
                role="tablist"
                aria-label="Clothing categories"
              >
                {CATEGORIES.map((category) => {
                  const isActive = selectedCategory === category && !showNewDropOnly;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setSelectedCategory(category);
                        setShowNewDropOnly(false);
                      }}
                      className={`min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#141413] text-white'
                          : 'bg-white text-[#575651] border border-[#E5E4DF] hover:text-[#141413]'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
                {showNewDropOnly && (
                  <button
                    type="button"
                    onClick={() => setShowNewDropOnly(false)}
                    className="min-h-[44px] px-3.5 rounded-xl text-xs font-medium bg-[#E8F3EC] text-[#14532D] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>New Bale Only</span>
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#141413]">
                  {showNewDropOnly
                    ? 'Fresh Bale Arrivals'
                    : selectedCategory === 'All'
                    ? 'Available Pieces'
                    : selectedCategory}
                </h2>
                <span className="text-xs text-[#6E6D68] tabular-nums">
                  {isCatalogLoading
                    ? 'Loading...'
                    : `${filteredItems.length} ${filteredItems.length === 1 ? 'item' : 'items'}`}
                </span>
              </div>

              {filteredItems.length === 0 ? (
                <div className="bg-white rounded-2xl border border-[#E5E4DF] p-8 text-center">
                  <p className="font-display text-lg font-semibold text-[#141413]">
                    No pieces match your filter
                  </p>
                  <p className="text-sm text-[#575651] mt-1">
                    Try clearing your search or switching back to all categories.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedSize('All');
                      setShowNewDropOnly(false);
                      setSearchQuery('');
                      setSortBy('featured');
                    }}
                    className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#14532D] text-white text-sm font-semibold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
                  {filteredItems.map((item) => (
                    <ProductCard
                      key={item.id}
                      item={item}
                      isSaved={savedIds.includes(item.id)}
                      isInBag={bagIds.includes(item.id)}
                      onToggleSave={(id) => void handleToggleSave(id)}
                      onToggleBag={(targetItem) => void handleToggleBag(targetItem)}
                      onOpenDetail={setSelectedItem}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeTab === 'saved' && (
          <section className="max-w-6xl mx-auto py-6 sm:py-8 px-4 sm:px-6">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141413]">
                  Saved Finds ({savedItems.length})
                </h1>
                <p className="text-sm text-[#575651] mt-1">
                  {user
                    ? 'Synced to your online Kikapu account.'
                    : 'Sign in with Google to sync saved finds across devices.'}
                </p>
              </div>
              {!user && (
                <button
                  type="button"
                  disabled={isSigningIn}
                  onClick={() => void handleSignIn()}
                  className="min-h-[44px] px-4 rounded-xl bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 self-start cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{isSigningIn ? 'Signing in...' : 'Sign in to Sync'}</span>
                </button>
              )}
            </div>

            {savedItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#E5E4DF] p-10 text-center max-w-lg mx-auto">
                <div className="w-12 h-12 rounded-2xl bg-[#EFEFEA] text-[#6E6D68] flex items-center justify-center mx-auto">
                  <Heart className="w-6 h-6" strokeWidth={1.6} />
                </div>
                <p className="font-display text-lg font-bold text-[#141413] mt-4">
                  No saved items yet
                </p>
                <p className="text-sm text-[#575651] mt-1">
                  Tap the heart icon on any mtumba piece to bookmark it here.
                </p>
                <button
                  type="button"
                  onClick={() => handleNavigate('shop', false)}
                  className="mt-5 min-h-[44px] px-5 rounded-xl bg-[#14532D] text-white text-sm font-semibold cursor-pointer"
                >
                  Browse Shop
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-6">
                {savedItems.map((item) => (
                  <ProductCard
                    key={item.id}
                    item={item}
                    isSaved
                    isInBag={bagIds.includes(item.id)}
                    onToggleSave={(id) => void handleToggleSave(id)}
                    onToggleBag={(targetItem) => void handleToggleBag(targetItem)}
                    onOpenDetail={setSelectedItem}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === 'sell' && (
          <SellForm
            isSignedIn={Boolean(user)}
            isSigningIn={isSigningIn}
            onSignIn={handleSignIn}
            onAddItem={handlePublishItem}
          />
        )}

        {activeTab === 'bag' && (
          <BagView
            bagItems={bagItems}
            pastOrders={pastOrders}
            isSignedIn={Boolean(user)}
            isSigningIn={isSigningIn}
            onSignIn={handleSignIn}
            onRemoveItem={(id) => void handleRemoveFromBag(id)}
            onCompleteOrder={handleCompleteOrder}
            lastOrder={lastOrder}
            onContinueShopping={() => handleNavigate('shop', false)}
          />
        )}
      </main>

      <footer className="border-t border-[#E5E4DF] py-6 px-4 sm:px-6 text-center text-xs text-[#6E6D68]">
        Kikapu Thrift · Curated Mtumba Marketplace · All prices in Kenyan Shillings (KSh)
      </footer>

      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 rounded-xl bg-[#141413] text-white text-xs sm:text-sm font-medium shadow-lg flex items-center gap-3 whitespace-nowrap max-w-[92vw]">
          <span className="truncate">{toastMessage}</span>
          {activeTab !== 'bag' && bagItems.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                handleNavigate('bag');
              }}
              className="text-[#86EFAC] font-semibold underline underline-offset-4 shrink-0 cursor-pointer"
            >
              View Bag
            </button>
          )}
        </div>
      )}

      <ProductSheet
        key={selectedItem?.id ?? 'none'}
        item={selectedItem}
        isSaved={selectedItem ? savedIds.includes(selectedItem.id) : false}
        isInBag={selectedItem ? bagIds.includes(selectedItem.id) : false}
        currentUserId={user?.uid ?? null}
        onClose={() => setSelectedItem(null)}
        onToggleSave={(id) => void handleToggleSave(id)}
        onAddToBag={(targetItem) => void handleAddToBag(targetItem)}
        onGoToBag={() => handleNavigate('bag')}
        onDeleteItem={handleDeleteItem}
      />

      <OfflineIndicator />

      <BottomTabBar
        activeTab={activeTab}
        onSelectTab={(tab) => handleNavigate(tab)}
        bagCount={bagItems.length}
        savedCount={savedItems.length}
      />
    </div>
  );
}
