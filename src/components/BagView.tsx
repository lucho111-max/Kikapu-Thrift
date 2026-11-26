import { useState, FormEvent } from 'react';
import {
  CheckCircle2,
  LogIn,
  MapPin,
  PackageCheck,
  Phone,
  ShoppingBag,
  Smartphone,
  Trash2,
  Truck,
} from 'lucide-react';
import { formatKsh } from '../data/items';
import {
  ClothingItem,
  DeliveryMethod,
  OrderConfirmation,
  PaymentMethod,
  StoredOrder,
} from '../types';
import { ItemImage } from './ItemImage';

interface BagViewProps {
  bagItems: ClothingItem[];
  pastOrders: StoredOrder[];
  isSignedIn: boolean;
  isSigningIn: boolean;
  onSignIn: () => Promise<boolean>;
  onRemoveItem: (id: string) => void;
  onCompleteOrder: (order: OrderConfirmation) => Promise<void>;
  lastOrder: OrderConfirmation | null;
  onContinueShopping: () => void;
}

const DELIVERY_OPTIONS: Array<{
  id: DeliveryMethod;
  label: string;
  sublabel: string;
  feeKsh: number;
}> = [
  {
    id: 'pickup_mtaani',
    label: 'Pick-up Mtaani Agent',
    sublabel: '24 hrs · Nairobi & environs',
    feeKsh: 150,
  },
  {
    id: 'nairobi_rider',
    label: 'Same-Day Nairobi Rider',
    sublabel: 'Delivered to your doorstep',
    feeKsh: 300,
  },
  {
    id: 'stall_pickup',
    label: 'CBD / Stall Pickup',
    sublabel: 'Collect at our Moi Ave counter',
    feeKsh: 0,
  },
];

export function BagView({
  bagItems,
  pastOrders,
  isSignedIn,
  isSigningIn,
  onSignIn,
  onRemoveItem,
  onCompleteOrder,
  lastOrder,
  onContinueShopping,
}: BagViewProps) {
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('pickup_mtaani');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('mpesa');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotalKsh = bagItems.reduce((sum, item) => sum + item.priceKsh, 0);
  const selectedDelivery =
    DELIVERY_OPTIONS.find((opt) => opt.id === deliveryMethod) ?? DELIVERY_OPTIONS[0];
  const freeDeliveryEligible = subtotalKsh >= 3000 && deliveryMethod === 'pickup_mtaani';
  const deliveryFeeKsh = freeDeliveryEligible ? 0 : selectedDelivery.feeKsh;
  const totalKsh = subtotalKsh + deliveryFeeKsh;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanedPhone = phone.replace(/\s+/g, '');
    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^(07|01|\+254)\d{8,9}$/.test(cleanedPhone)) {
      setFormError('Enter a valid Kenyan phone number (e.g. 0712 345 678).');
      return;
    }
    if (deliveryMethod !== 'stall_pickup' && location.trim().length < 2) {
      setFormError('Enter your estate or Pick-up Mtaani point.');
      return;
    }

    if (!isSignedIn) {
      const signedInOk = await onSignIn();
      if (!signedInOk) {
        setFormError('Sign in with Google to save your order and complete checkout.');
        return;
      }
    }

    setFormError('');
    setIsSubmitting(true);
    try {
      const orderNumber = `KKP-${Math.floor(1000 + Math.random() * 9000)}`;
      await onCompleteOrder({
        orderNumber,
        items: bagItems,
        subtotalKsh,
        deliveryFeeKsh,
        totalKsh,
        deliveryMethod,
        paymentMethod,
        customerName: customerName.trim(),
        phone: cleanedPhone,
        location:
          deliveryMethod === 'stall_pickup'
            ? 'Moi Avenue Pickup Counter'
            : location.trim(),
        createdAt: new Date().toLocaleTimeString('en-KE', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      });
    } catch {
      setFormError('Could not save your order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="max-w-5xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-8">
      {lastOrder && bagItems.length === 0 ? (
        <div className="max-w-xl mx-auto bg-white rounded-3xl border border-[#E5E4DF] p-6 sm:p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-[#E8F3EC] text-[#14532D] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8" strokeWidth={1.8} />
          </div>
          <p className="text-xs font-medium text-[#6E6D68] mt-4">
            Order #{lastOrder.orderNumber} · {lastOrder.createdAt}
          </p>
          <h1 className="font-display text-2xl font-bold text-[#141413] mt-1">
            Order Confirmed & Saved
          </h1>
          <p className="text-sm text-[#575651] mt-2 leading-relaxed">
            {lastOrder.paymentMethod === 'mpesa'
              ? `M-Pesa STK prompt for ${formatKsh(lastOrder.totalKsh)} sent to ${lastOrder.phone}. Enter your PIN on your phone to complete.`
              : `Pay ${formatKsh(lastOrder.totalKsh)} via M-Pesa Till or cash on delivery at ${lastOrder.location}.`}
          </p>

          <div className="mt-6 pt-5 border-t border-[#EFEFEA] text-left space-y-2.5 text-sm">
            {lastOrder.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4">
                <span className="text-[#141413] truncate">
                  {item.title} ({item.size})
                </span>
                <span className="font-semibold tabular-nums shrink-0">
                  {formatKsh(item.priceKsh)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between gap-4 text-[#6E6D68]">
              <span>Delivery ({lastOrder.location})</span>
              <span className="tabular-nums">
                {lastOrder.deliveryFeeKsh === 0 ? 'Free' : formatKsh(lastOrder.deliveryFeeKsh)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-2 border-t border-[#EFEFEA] font-bold text-base">
              <span>Total</span>
              <span className="text-[#14532D] tabular-nums">
                {formatKsh(lastOrder.totalKsh)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueShopping}
            className="mt-6 w-full min-h-[48px] rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#114425] active:scale-[0.98] transition-all cursor-pointer"
          >
            Keep Browsing Mtumba Drops
          </button>
        </div>
      ) : bagItems.length === 0 ? (
        <div className="max-w-lg mx-auto py-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-[#EFEFEA] text-[#6E6D68] flex items-center justify-center mx-auto">
            <ShoppingBag className="w-7 h-7" strokeWidth={1.6} />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#141413] mt-4">
            Your Kikapu is empty
          </h1>
          <p className="text-sm text-[#575651] mt-2">
            Every mtumba piece is 1-of-1. Add your finds before someone else grabs them.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="mt-6 min-h-[48px] px-6 rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#114425] active:scale-[0.98] transition-all cursor-pointer"
          >
            Explore Today&apos;s Bale
          </button>
        </div>
      ) : (
        <>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#141413]">
              Your Kikapu ({bagItems.length})
            </h1>
            <p className="text-sm text-[#575651] mt-1">
              Free Pick-up Mtaani delivery on orders above KSh 3,000.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              {bagItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-[#E5E4DF] p-3.5 flex items-center gap-4"
                >
                  <div className="w-20 h-20 rounded-xl bg-[#EFEFEA] overflow-hidden shrink-0">
                    <ItemImage
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#6E6D68] truncate">
                      Size {item.size} · {item.origin}
                    </p>
                    <h2 className="text-[15px] font-semibold text-[#141413] truncate mt-0.5">
                      {item.title}
                    </h2>
                    <p className="text-[15px] font-bold text-[#14532D] tabular-nums mt-1">
                      {formatKsh(item.priceKsh)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Remove ${item.title} from bag`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6E6D68] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSubmit}
              className="lg:col-span-5 bg-white rounded-2xl border border-[#E5E4DF] p-5 sm:p-6 space-y-5"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-[#141413]">
                  Delivery & M-Pesa Checkout
                </h2>
                <p className="text-xs text-[#6E6D68] mt-0.5">
                  Fast dispatch across Nairobi & Kenya
                </p>
              </div>

              {!isSignedIn && (
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E5E4DF] flex items-center justify-between gap-3">
                  <span className="text-xs text-[#3F3E3A]">
                    Sign in to save your order history online.
                  </span>
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={() => void onSignIn()}
                    className="min-h-[38px] px-3 rounded-lg bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{isSigningIn ? 'Signing in...' : 'Sign in'}</span>
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#3F3E3A] block">
                  Delivery Method
                </span>
                {DELIVERY_OPTIONS.map((opt) => {
                  const isSelected = deliveryMethod === opt.id;
                  const effectiveFee =
                    subtotalKsh >= 3000 && opt.id === 'pickup_mtaani' ? 0 : opt.feeKsh;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDeliveryMethod(opt.id)}
                      className={`w-full min-h-[52px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[#14532D] bg-[#F2F8F4]'
                          : 'border-[#E5E4DF] hover:bg-[#F7F7F5]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#141413]">{opt.label}</p>
                        <p className="text-xs text-[#6E6D68]">{opt.sublabel}</p>
                      </div>
                      <span className="text-sm font-bold text-[#141413] tabular-nums shrink-0">
                        {effectiveFee === 0 ? 'Free' : formatKsh(effectiveFee)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2">
                <span className="text-xs font-semibold text-[#3F3E3A] block">
                  Payment Option
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('mpesa')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      paymentMethod === 'mpesa'
                        ? 'border-[#14532D] bg-[#E8F3EC] text-[#14532D]'
                        : 'border-[#E5E4DF] text-[#3F3E3A]'
                    }`}
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>M-Pesa Express</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'border-[#14532D] bg-[#E8F3EC] text-[#14532D]'
                        : 'border-[#E5E4DF] text-[#3F3E3A]'
                    }`}
                  >
                    <Truck className="w-4 h-4" />
                    <span>Pay on Delivery</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="text-xs font-semibold text-[#3F3E3A] block mb-1"
                  >
                    Full Name
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    maxLength={80}
                    placeholder="e.g. Wanjiku Kamau"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#D4D3CE] bg-white text-sm text-[#141413] placeholder:text-[#8C8B85] focus:outline-none focus:border-[#14532D]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="text-xs font-semibold text-[#3F3E3A] block mb-1"
                  >
                    M-Pesa / Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#8C8B85] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="checkout-phone"
                      type="tel"
                      maxLength={16}
                      placeholder="0712 345 678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-[#D4D3CE] bg-white text-sm text-[#141413] placeholder:text-[#8C8B85] focus:outline-none focus:border-[#14532D] tabular-nums"
                    />
                  </div>
                </div>

                {deliveryMethod !== 'stall_pickup' && (
                  <div>
                    <label
                      htmlFor="checkout-location"
                      className="text-xs font-semibold text-[#3F3E3A] block mb-1"
                    >
                      {deliveryMethod === 'pickup_mtaani'
                        ? 'Pick-up Mtaani Agent / Town'
                        : 'Estate & Apartment / Landmark'}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-[#8C8B85] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="checkout-location"
                        type="text"
                        maxLength={120}
                        placeholder={
                          deliveryMethod === 'pickup_mtaani'
                            ? 'e.g. Roysambu Quickmart Agent'
                            : 'e.g. Kilimani, Kirichwa Rd'
                        }
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-[#D4D3CE] bg-white text-sm text-[#141413] placeholder:text-[#8C8B85] focus:outline-none focus:border-[#14532D]"
                      />
                    </div>
                  </div>
                )}
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#B91C1C]" role="alert">
                  {formError}
                </p>
              )}

              <div className="pt-4 border-t border-[#EFEFEA] space-y-1.5 text-sm">
                <div className="flex justify-between text-[#575651]">
                  <span>Items subtotal</span>
                  <span className="tabular-nums">{formatKsh(subtotalKsh)}</span>
                </div>
                <div className="flex justify-between text-[#575651]">
                  <span>Delivery</span>
                  <span className="tabular-nums">
                    {deliveryFeeKsh === 0 ? 'Free' : formatKsh(deliveryFeeKsh)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base text-[#141413] pt-1">
                  <span>Total</span>
                  <span className="text-[#14532D] tabular-nums">{formatKsh(totalKsh)}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || isSigningIn}
                className="w-full min-h-[48px] rounded-xl bg-[#14532D] text-white text-sm font-semibold hover:bg-[#114425] active:scale-[0.98] transition-all cursor-pointer disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Saving Order...'
                  : !isSignedIn
                  ? `Sign in & Pay ${formatKsh(totalKsh)}`
                  : paymentMethod === 'mpesa'
                  ? `Pay ${formatKsh(totalKsh)} with M-Pesa`
                  : `Confirm Order — ${formatKsh(totalKsh)}`}
              </button>
            </form>
          </div>
        </>
      )}

      {isSignedIn && pastOrders.length > 0 && (
        <div className="pt-6 border-t border-[#E5E4DF] space-y-4">
          <div className="flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-[#14532D]" />
            <h2 className="font-display text-lg font-bold text-[#141413]">
              Your Past Orders ({pastOrders.length})
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {pastOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-[#E5E4DF] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#14532D]">
                    #{order.orderNumber} · {order.createdAtLabel}
                  </span>
                  <span className="text-sm font-bold text-[#141413] tabular-nums">
                    {formatKsh(order.totalKsh)}
                  </span>
                </div>
                <p className="text-sm text-[#3F3E3A] line-clamp-2">{order.itemsSummary}</p>
                <p className="text-xs text-[#6E6D68] truncate">
                  {order.paymentMethod === 'mpesa' ? 'M-Pesa' : 'Pay on Delivery'} · {order.location}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
