import React, {useEffect, useState} from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Smartphone,
  Trash2,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import {
  CartItem,
  FREE_DELIVERY_THRESHOLD,
  GOVERNORATES,
  PAYMENT_METHODS,
  PaymentMethodId,
  formatEGP,
} from '../data/catalog';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onClearCart: () => void;
}

type DrawerStep = 'cart' | 'checkout' | 'receipt';

interface OrderReceipt {
  orderId: string;
  customerName: string;
  phone: string;
  governorate: string;
  address: string;
  paymentMethod: PaymentMethodId;
  totalEgp: number;
  eta: string;
  itemsCount: number;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [step, setStep] = useState<DrawerStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  // Checkout state
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [govIndex, setGovIndex] = useState(0);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('vodafone');
  const [walletSender, setWalletSender] = useState('');
  const [instapayHandle, setInstapayHandle] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [formError, setFormError] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPriceEgp * item.quantity,
    0
  );
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const discountedSubtotal = Math.max(0, subtotal - discount);
  const selectedGov = GOVERNORATES[govIndex] || GOVERNORATES[0];
  const deliveryFee =
    items.length === 0 || discountedSubtotal >= FREE_DELIVERY_THRESHOLD
      ? 0
      : selectedGov.fee;
  const total = discountedSubtotal + deliveryFee;
  const remainingForFree = Math.max(
    0,
    FREE_DELIVERY_THRESHOLD - discountedSubtotal
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'STACKS10' || code === 'CAIRO10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('الكود غير صالح. جرب كود STACKS10 لخصم 10%.');
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('يرجى كتابة الاسم بالكامل.');
      return;
    }
    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^01[0125][0-9]{8}$/.test(cleanPhone)) {
      setFormError('يرجى إدخال رقم موبايل مصري صحيح (مثال: 01012345678).');
      return;
    }
    if (!address.trim() || address.trim().length < 8) {
      setFormError('يرجى كتابة عنوان التوصيل بالتفصيل.');
      return;
    }
    if (paymentMethod === 'vodafone' && !/^01[0125][0-9]{8}$/.test(walletSender.replace(/\s+/g, ''))) {
      setFormError('يرجى إدخال رقم المحفظة الإلكترونية المحول منها.');
      return;
    }
    if (paymentMethod === 'instapay' && !instapayHandle.trim()) {
      setFormError('يرجى إدخال عنوان إنستا باي أو رقم العملية.');
      return;
    }
    if (paymentMethod === 'card' && (cardLast4.replace(/\D/g, '').length < 12 || !cardExpiry.trim())) {
      setFormError('يرجى إكمال بيانات البطاقة البنكية أو بطاقة ميزة.');
      return;
    }

    setFormError('');
    const orderNum = `STK-${Math.floor(1000 + Math.random() * 9000)}`;
    const totalCount = items.reduce((s, i) => s + i.quantity, 0);

    setReceipt({
      orderId: orderNum,
      customerName: customerName.trim(),
      phone: cleanPhone,
      governorate: selectedGov.name,
      address: address.trim(),
      paymentMethod,
      totalEgp: total,
      eta: selectedGov.eta,
      itemsCount: totalCount,
    });
    onClearCart();
    setStep('receipt');
  };

  const renderPaymentIcon = (id: PaymentMethodId) => {
    switch (id) {
      case 'vodafone':
        return <Wallet className="w-4 h-4 text-[#B8501A]" />;
      case 'instapay':
        return <Smartphone className="w-4 h-4 text-[#B8501A]" />;
      case 'card':
        return <CreditCard className="w-4 h-4 text-[#B8501A]" />;
      case 'cod':
        return <Truck className="w-4 h-4 text-[#B8501A]" />;
    }
  };

  return (
    <>
      {/* Veil overlay */}
      <div
        onClick={onClose}
        aria-hidden={!open}
        className={`fixed inset-0 z-40 bg-[#B8501A]/20 backdrop-blur-[2px] transition-opacity duration-450 ${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Slide-over drawer (on left side in RTL) */}
      <aside
        aria-label="سلة التسوق"
        aria-hidden={!open}
        className="fixed top-0 left-0 bottom-0 z-50 w-[min(450px,94vw)] bg-[#FFFBEF] shadow-2xl flex flex-col border-r border-[#3F2E12]/14"
        style={{
          transform: open ? 'translateX(0)' : 'translateX(-105%)',
          transition: 'transform 0.6s cubic-bezier(0.3, 0, 0.15, 1)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-7 pt-7 pb-4 border-b border-[#3F2E12]/12">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="العودة للسلة"
                className="w-8 h-8 rounded-full grid place-items-center hover:bg-[#FAF2D8] text-[#3F2E12] cursor-pointer"
              >
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
            <h2 className="font-ruqaa text-[34px] font-bold text-[#B8501A] leading-none">
              {step === 'cart'
                ? 'السلة'
                : step === 'checkout'
                  ? 'إتمام الطلب'
                  : 'تأكيد الطلب'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق السلة"
            className="w-9 h-9 rounded-full grid place-items-center text-[#3F2E12] hover:bg-[#FAF2D8] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step 1: Cart Items */}
        {step === 'cart' && (
          <>
            {/* Free delivery threshold indicator */}
            {items.length > 0 && (
              <div className="px-7 py-3 bg-[#FAF2D8] border-b border-[#3F2E12]/10 text-[13px]">
                {remainingForFree > 0 ? (
                  <p className="text-[#3F2E12] font-semibold">
                    أضف منتجات بقيمة{' '}
                    <span className="text-[#B8501A] font-bold tabular-nums">
                      {formatEGP(remainingForFree)}
                    </span>{' '}
                    للحصول على توصيل مجاني.
                  </p>
                ) : (
                  <p className="text-[#3F2E12] font-bold">
                    تهانينا! طلبك مؤهل للتوصيل المجاني داخل القاهرة والجيزة.
                  </p>
                )}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-7 py-4">
              {items.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="font-ruqaa text-2xl text-[#3F2E12] mb-2">
                    الطبق فارغ حتى الآن.
                  </p>
                  <p className="text-[14px] text-[#8A7A5C] mb-6">
                    اختر نكهة الصوص من القصة التفاعلية أو تصفح قائمة المتجر لإضافة
                    أطباق البان كيك الطازجة.
                  </p>
                  <a
                    href="#shop"
                    onClick={onClose}
                    className="inline-block py-2.5 px-6 rounded-full bg-[#B8501A] text-[#FFFBEF] text-[14px] font-bold"
                  >
                    تصفح القائمة
                  </a>
                </div>
              ) : (
                <div className="divide-y divide-[#3F2E12]/12">
                  {items.map((item) => (
                    <div
                      key={item.cartId}
                      className="py-4 grid grid-cols-[64px_1fr_auto] gap-3.5 items-center"
                    >
                      {/* Thumbnail */}
                      <div className="w-16 h-16 rounded-xl bg-[#FAF2D8] overflow-hidden border border-[#3F2E12]/10">
                        {item.isStoryCrop ? (
                          <div
                            className="w-full h-full"
                            style={{
                              backgroundImage: `url(${item.thumbnail})`,
                              backgroundSize: '330% auto',
                              backgroundPosition: '50% 64%',
                              backgroundRepeat: 'no-repeat',
                            }}
                          />
                        ) : (
                          <img
                            src={item.thumbnail}
                            alt={item.nameAr}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      {/* Details + Quantity Steppers */}
                      <div className="min-w-0">
                        <div className="text-[14.5px] font-bold text-[#3F2E12] truncate">
                          {item.nameAr}
                        </div>
                        <div className="text-[12.5px] text-[#8A7A5C] mt-0.5 truncate">
                          {item.variantAr}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="inline-flex items-center border border-[#3F2E12]/18 rounded-lg bg-[#FAF2D8]">
                            <button
                              type="button"
                              aria-label="تقليل الكمية"
                              onClick={() => onUpdateQty(item.cartId, -1)}
                              className="w-6 h-6 grid place-items-center text-[#3F2E12] hover:text-[#B8501A] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-[13px] font-bold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="زيادة الكمية"
                              onClick={() => onUpdateQty(item.cartId, 1)}
                              className="w-6 h-6 grid place-items-center text-[#3F2E12] hover:text-[#B8501A] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            aria-label={`حذف ${item.nameAr}`}
                            onClick={() => onRemoveItem(item.cartId)}
                            className="p-1 text-[#8A7A5C] hover:text-[#B8501A] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Line price */}
                      <div className="text-[14.5px] font-bold text-[#3F2E12] tabular-nums whitespace-nowrap">
                        {formatEGP(item.unitPriceEgp * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="px-7 pb-6 pt-4 border-t border-[#3F2E12]/14 bg-[#FFFBEF]">
                {/* Promo code */}
                <form onSubmit={handleApplyPromo} className="flex gap-2 mb-4">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="كود الخصم (مثال: STACKS10)"
                    className="flex-1 px-3 py-2 rounded-xl border border-[#3F2E12]/18 bg-[#FAF2D8]/60 text-[13px] text-[#3F2E12] placeholder:text-[#8A7A5C] focus:outline-none focus:border-[#B8501A]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl border border-[#3F2E12]/25 text-[13px] font-bold text-[#3F2E12] hover:border-[#B8501A] hover:text-[#B8501A] cursor-pointer whitespace-nowrap"
                  >
                    تطبيق
                  </button>
                </form>
                {promoError && (
                  <p className="text-[12px] text-[#B8501A] mb-3">{promoError}</p>
                )}
                {promoApplied && (
                  <p className="text-[12.5px] font-semibold text-[#3F2E12] mb-3">
                    تم تطبيق خصم 10% (- {formatEGP(discount)})
                  </p>
                )}

                <div className="space-y-1.5 text-[14px] mb-4">
                  <div className="flex justify-between text-[#8A7A5C]">
                    <span>المجموع الفرعي</span>
                    <span className="tabular-nums">{formatEGP(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#8A7A5C]">
                    <span>التوصيل ({selectedGov.name.split(' ')[0]})</span>
                    <span className="tabular-nums">
                      {deliveryFee === 0 ? 'مجاني' : formatEGP(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[17px] font-bold text-[#3F2E12] pt-2 border-t border-[#3F2E12]/10">
                    <span>الإجمالي</span>
                    <span className="text-[#B8501A] tabular-nums">
                      {formatEGP(total)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-[52px] rounded-full bg-[#B8501A] text-[#FFFBEF] text-[15px] font-bold hover:bg-[#9D4213] transition-colors cursor-pointer"
                >
                  متابعة للدفع المحلي
                </button>
              </div>
            )}
          </>
        )}

        {/* Step 2: Egyptian Checkout & Payment Methods */}
        {step === 'checkout' && (
          <form
            onSubmit={handleSubmitOrder}
            className="flex-1 flex flex-col overflow-hidden"
          >
            <div className="flex-1 overflow-y-auto px-7 py-5 space-y-5">
              {/* Delivery details */}
              <div className="space-y-3">
                <h3 className="text-[14px] font-bold text-[#3F2E12]">
                  بيانات التوصيل في مصر
                </h3>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#8A7A5C] mb-1">
                    الاسم بالكامل
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="أحمد محمد محمود"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#3F2E12]/18 bg-[#FAF2D8]/50 text-[14px] focus:outline-none focus:border-[#B8501A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#8A7A5C] mb-1">
                      رقم الموبايل
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01012345678"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#3F2E12]/18 bg-[#FAF2D8]/50 text-[14px] text-right tabular-nums focus:outline-none focus:border-[#B8501A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#8A7A5C] mb-1">
                      المحافظة
                    </label>
                    <select
                      value={govIndex}
                      onChange={(e) => setGovIndex(Number(e.target.value))}
                      className="w-full px-3 py-2.5 rounded-xl border border-[#3F2E12]/18 bg-[#FAF2D8]/50 text-[13.5px] focus:outline-none focus:border-[#B8501A]"
                    >
                      {GOVERNORATES.map((g, idx) => (
                        <option key={g.name} value={idx}>
                          {g.name.split(' ')[0]} ({formatEGP(g.fee)})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#8A7A5C] mb-1">
                    العنوان بالتفصيل
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="الشارع، رقم العقار، الدور، علامة مميزة"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#3F2E12]/18 bg-[#FAF2D8]/50 text-[14px] focus:outline-none focus:border-[#B8501A]"
                  />
                </div>
              </div>

              {/* Payment method selector */}
              <div className="space-y-2.5 pt-2 border-t border-[#3F2E12]/12">
                <h3 className="text-[14px] font-bold text-[#3F2E12]">
                  اختر وسيلة الدفع (بالجنيه المصري)
                </h3>

                <div className="space-y-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const selected = paymentMethod === pm.id;
                    return (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`w-full text-right p-3.5 rounded-xl border transition-colors cursor-pointer flex items-start gap-3 ${
                          selected
                            ? 'border-[#B8501A] bg-[#FAF2D8]'
                            : 'border-[#3F2E12]/15 hover:border-[#3F2E12]/35'
                        }`}
                      >
                        <span className="mt-0.5 shrink-0">
                          {renderPaymentIcon(pm.id)}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[14px] font-bold text-[#3F2E12]">
                              {pm.nameAr}
                            </span>
                            <span className="text-[11.5px] font-semibold text-[#8A7A5C]">
                              {pm.feeAr}
                            </span>
                          </div>
                          <div className="text-[12px] text-[#8A7A5C] mt-0.5">
                            {pm.subtitleAr}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Contextual payment inputs */}
                {paymentMethod === 'vodafone' && (
                  <div className="p-3.5 rounded-xl bg-[#FAF2D8] border border-[#B8501A]/30 space-y-2">
                    <p className="text-[12.5px] text-[#3F2E12] leading-relaxed">
                      حول مبلغ{' '}
                      <strong className="text-[#B8501A] tabular-nums">
                        {formatEGP(total)}
                      </strong>{' '}
                      إلى رقم فودافون كاش / المحفظة:{' '}
                      <strong dir="ltr" className="tabular-nums">
                        010 2458 9100
                      </strong>
                    </p>
                    <input
                      type="tel"
                      dir="ltr"
                      value={walletSender}
                      onChange={(e) => setWalletSender(e.target.value)}
                      placeholder="رقم المحفظة المحول منها (010...)"
                      className="w-full px-3 py-2 rounded-lg border border-[#3F2E12]/20 bg-[#FFFBEF] text-[13px] text-right tabular-nums"
                    />
                  </div>
                )}

                {paymentMethod === 'instapay' && (
                  <div className="p-3.5 rounded-xl bg-[#FAF2D8] border border-[#B8501A]/30 space-y-2">
                    <p className="text-[12.5px] text-[#3F2E12] leading-relaxed">
                      حول مبلغ{' '}
                      <strong className="text-[#B8501A] tabular-nums">
                        {formatEGP(total)}
                      </strong>{' '}
                      عبر تطبيق إنستا باي إلى:{' '}
                      <strong dir="ltr">stacks.cafe@instapay</strong>
                    </p>
                    <input
                      type="text"
                      value={instapayHandle}
                      onChange={(e) => setInstapayHandle(e.target.value)}
                      placeholder="عنوان إنستا باي الخاص بك أو رقم المرجع"
                      className="w-full px-3 py-2 rounded-lg border border-[#3F2E12]/20 bg-[#FFFBEF] text-[13px]"
                    />
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="p-3.5 rounded-xl bg-[#FAF2D8] border border-[#B8501A]/30 space-y-2">
                    <p className="text-[12.5px] text-[#3F2E12]">
                      يدعم بطاقات ميزة المحلية، فيزا، وماستركارد بالجنيه المصري.
                    </p>
                    <input
                      type="text"
                      dir="ltr"
                      maxLength={19}
                      value={cardLast4}
                      onChange={(e) => setCardLast4(e.target.value)}
                      placeholder="رقم البطاقة (16 رقم)"
                      className="w-full px-3 py-2 rounded-lg border border-[#3F2E12]/20 bg-[#FFFBEF] text-[13px] text-right tabular-nums"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        dir="ltr"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="MM/YY"
                        className="px-3 py-2 rounded-lg border border-[#3F2E12]/20 bg-[#FFFBEF] text-[13px] text-right tabular-nums"
                      />
                      <input
                        type="password"
                        dir="ltr"
                        maxLength={4}
                        placeholder="CVV"
                        className="px-3 py-2 rounded-lg border border-[#3F2E12]/20 bg-[#FFFBEF] text-[13px] text-right tabular-nums"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="p-3.5 rounded-xl bg-[#FAF2D8] border border-[#B8501A]/30 text-[12.5px] text-[#3F2E12]">
                    ستقوم بدفع{' '}
                    <strong className="text-[#B8501A] tabular-nums">
                      {formatEGP(total)}
                    </strong>{' '}
                    نقداً أو ببطاقة ميزة للمندوب عند استلام طلبك ساخناً.
                  </div>
                )}
              </div>

              {formError && (
                <p className="text-[13px] font-bold text-[#B8501A]">
                  {formError}
                </p>
              )}
            </div>

            <div className="px-7 pb-6 pt-4 border-t border-[#3F2E12]/14 bg-[#FFFBEF]">
              <button
                type="submit"
                className="w-full h-[52px] rounded-full bg-[#B8501A] text-[#FFFBEF] text-[15px] font-bold hover:bg-[#9D4213] transition-colors cursor-pointer tabular-nums"
              >
                تأكيد الطلب · {formatEGP(total)}
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Order Receipt */}
        {step === 'receipt' && receipt && (
          <div className="flex-1 overflow-y-auto px-7 py-8 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-[#B8501A]">
                <CheckCircle2 className="w-9 h-9 shrink-0" />
                <div>
                  <div className="text-[12.5px] font-bold text-[#8A7A5C] tabular-nums">
                    رقم الطلب #{receipt.orderId}
                  </div>
                  <h3 className="font-ruqaa text-3xl font-bold text-[#3F2E12]">
                    تم استلام طلبك بنجاح
                  </h3>
                </div>
              </div>

              <p className="text-[14.5px] text-[#3F2E12]/85 leading-relaxed">
                شكراً لك يا <strong>{receipt.customerName}</strong>! بدأنا للتو في
                تجهيز البان كيك الطازج على الصاج الساخن.
              </p>

              <div className="bg-[#FAF2D8] rounded-2xl border border-[#3F2E12]/14 p-5 space-y-3 text-[13.5px]">
                <div className="flex justify-between">
                  <span className="text-[#8A7A5C]">عدد القطع</span>
                  <span className="font-bold tabular-nums">
                    {receipt.itemsCount} منتجات
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A7A5C]">طريقة الدفع</span>
                  <span className="font-bold">
                    {
                      PAYMENT_METHODS.find((p) => p.id === receipt.paymentMethod)
                        ?.nameAr
                    }
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A7A5C]">الوصول المتوقع</span>
                  <span className="font-bold">{receipt.eta}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8A7A5C]">العنوان</span>
                  <span className="font-semibold text-left max-w-[60%]">
                    {receipt.address}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-[#3F2E12]/12 text-[16px]">
                  <span className="font-bold">الإجمالي بالجنيه المصري</span>
                  <span className="font-bold text-[#B8501A] tabular-nums">
                    {formatEGP(receipt.totalEgp)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setStep('cart');
                onClose();
              }}
              className="w-full h-[52px] mt-8 rounded-full bg-[#3F2E12] text-[#FFFBEF] text-[15px] font-bold hover:bg-[#B8501A] transition-colors cursor-pointer"
            >
              العودة للمتجر
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
