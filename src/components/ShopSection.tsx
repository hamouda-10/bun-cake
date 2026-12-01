import React, {useState} from 'react';
import {Check, Plus, SlidersHorizontal, X} from 'lucide-react';
import {
  CategoryKey,
  FREE_DELIVERY_THRESHOLD,
  PAYMENT_METHODS,
  PRODUCTS,
  PRODUCT_ADDONS,
  ProductItem,
  STILLS,
  SYRUPS,
  SyrupKey,
  formatEGP,
} from '../data/catalog';

interface ShopSectionProps {
  onAddToCart: (payload: {
    productId: string;
    nameAr: string;
    variantAr: string;
    unitPriceEgp: number;
    quantity: number;
    thumbnail: string;
    isStoryCrop?: boolean;
  }) => void;
}

const CATEGORIES: Array<{key: CategoryKey; label: string}> = [
  {key: 'all', label: 'الكل'},
  {key: 'stacks', label: 'أطباق البان كيك'},
  {key: 'boxes', label: 'ميني وبوكسات'},
  {key: 'syrups', label: 'الصوصات والإضافات'},
];

const ProductImage: React.FC<{
  src: string;
  alt: string;
  isStoryCrop?: boolean;
}> = ({src, alt, isStoryCrop}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F3E9C6] text-[#B8501A] p-6 text-center">
        <span className="font-ruqaa text-3xl font-bold mb-1">ستاكـس</span>
        <span className="text-xs font-semibold text-[#8A7A5C]">{alt}</span>
      </div>
    );
  }

  if (isStoryCrop) {
    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full bg-[#FAF2D8] transition-transform duration-500 group-hover:scale-[1.03]"
        style={{
          backgroundImage: `url(${src})`,
          backgroundSize: '215% auto',
          backgroundPosition: '50% 63%',
          backgroundRepeat: 'no-repeat',
        }}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
    />
  );
};

export const ShopSection: React.FC<ShopSectionProps> = ({onAddToCart}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [cardSyrupMap, setCardSyrupMap] = useState<Record<string, SyrupKey>>({
    'stacks-two': 'honey',
    'stacks-three': 'honey',
  });
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [modalProduct, setModalProduct] = useState<ProductItem | null>(null);
  const [modalSyrup, setModalSyrup] = useState<SyrupKey>('honey');
  const [modalAddons, setModalAddons] = useState<string[]>([]);
  const [modalQty, setModalQty] = useState<number>(1);

  const filteredProducts =
    activeCategory === 'all'
      ? PRODUCTS
      : PRODUCTS.filter((p) => p.category === activeCategory);

  const triggerAddedFeedback = (id: string) => {
    setJustAddedId(id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === id ? null : curr));
    }, 1400);
  };

  const handleQuickAdd = (product: ProductItem) => {
    const syrupKey = cardSyrupMap[product.id] || 'honey';
    const syrup = SYRUPS.find((s) => s.key === syrupKey) || SYRUPS[0];

    let thumb = product.image;
    if (product.id === 'stacks-two') {
      thumb = STILLS[syrup.still];
    }

    const variantLabel = product.customizableSyrup
      ? `${syrup.nameAr} · ${product.servingAr}`
      : product.servingAr;

    onAddToCart({
      productId: product.customizableSyrup
        ? `${product.id}-${syrup.key}`
        : product.id,
      nameAr: product.nameAr,
      variantAr: variantLabel,
      unitPriceEgp: product.priceEgp,
      quantity: 1,
      thumbnail: thumb,
      isStoryCrop: product.isStoryCrop,
    });
    triggerAddedFeedback(product.id);
  };

  const openCustomizeModal = (product: ProductItem) => {
    setModalProduct(product);
    setModalSyrup(cardSyrupMap[product.id] || 'honey');
    setModalAddons([]);
    setModalQty(1);
  };

  const toggleAddon = (addonId: string) => {
    setModalAddons((prev) =>
      prev.includes(addonId)
        ? prev.filter((id) => id !== addonId)
        : [...prev, addonId]
    );
  };

  const handleConfirmModalAdd = () => {
    if (!modalProduct) return;
    const syrup = SYRUPS.find((s) => s.key === modalSyrup) || SYRUPS[0];
    const selectedAddonItems = PRODUCT_ADDONS.filter((a) =>
      modalAddons.includes(a.id)
    );
    const addonsPrice = selectedAddonItems.reduce(
      (sum, a) => sum + a.priceEgp,
      0
    );

    const parts: string[] = [];
    if (modalProduct.customizableSyrup) {
      parts.push(syrup.nameAr);
    } else {
      parts.push(modalProduct.servingAr);
    }
    if (selectedAddonItems.length > 0) {
      parts.push(selectedAddonItems.map((a) => a.nameAr).join(' + '));
    }

    const thumb =
      modalProduct.id === 'stacks-two'
        ? STILLS[syrup.still]
        : modalProduct.image;

    onAddToCart({
      productId: `${modalProduct.id}-${modalSyrup}-${modalAddons.sort().join('_')}`,
      nameAr: modalProduct.nameAr,
      variantAr: parts.join(' · '),
      unitPriceEgp: modalProduct.priceEgp + addonsPrice,
      quantity: modalQty,
      thumbnail: thumb,
      isStoryCrop: modalProduct.isStoryCrop,
    });
    triggerAddedFeedback(modalProduct.id);
    setModalProduct(null);
  };

  return (
    <div className="bg-[#FAF2D8] text-[#3F2E12]">
      {/* Section 1: Storefront Catalog */}
      <section
        id="shop"
        className="max-w-[1280px] mx-auto px-5 md:px-10 pt-20 pb-24 border-t border-[#3F2E12]/12"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-[13px] font-bold text-[#8A7A5C] mb-2">
              مخبز ستاكـس · القاهرة والجيزة والإسكندرية
            </p>
            <h2 className="font-ruqaa text-4xl md:text-5xl font-bold text-[#B8501A] leading-tight">
              قائمة البان كيك والصوصات
            </h2>
            <p className="mt-3 text-[16px] text-[#3F2E12]/85 max-w-xl leading-relaxed">
              تُخبز كل وجبة عند الطلب على الصاج الحديدي الساخن وتصل إليك طازجة
              بالجنيه المصري مع إمكانية اختيار الصوص والإضافات.
            </p>
          </div>

          {/* Interactive Filter Bar */}
          <div
            role="tablist"
            aria-label="تصنيف المنتجات"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#F3E9C6] rounded-xl border border-[#3F2E12]/10 shrink-0"
          >
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(cat.key)}
                  className={`px-4 py-2 text-[13.5px] font-bold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#B8501A] text-[#FFFBEF] shadow-xs'
                      : 'text-[#3F2E12] hover:bg-[#FFFBEF]/60'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => {
            const currentSyrupKey = cardSyrupMap[product.id] || 'honey';
            const currentSyrup =
              SYRUPS.find((s) => s.key === currentSyrupKey) || SYRUPS[0];
            const displayImage =
              product.id === 'stacks-two'
                ? STILLS[currentSyrup.still]
                : product.image;
            const isAdded = justAddedId === product.id;

            return (
              <article
                key={product.id}
                className="group flex flex-col bg-[#FFFBEF] rounded-2xl border border-[#3F2E12]/14 overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF2D8]">
                  <ProductImage
                    src={displayImage}
                    alt={product.nameAr}
                    isStoryCrop={product.isStoryCrop}
                  />
                </div>

                <div className="flex flex-col flex-1 p-6">
                  {/* Quiet unboxed metadata line */}
                  <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#8A7A5C] mb-2">
                    <span>{product.categoryLabelAr}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.servingAr}</span>
                    {product.badgeText ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#B8501A]">{product.badgeText}</span>
                      </>
                    ) : null}
                  </div>

                  <div className="flex items-start justify-between gap-3 mb-2.5">
                    <h3 className="font-ruqaa text-[26px] font-bold text-[#3F2E12] leading-snug">
                      {product.nameAr}
                    </h3>
                    <span className="font-ruqaa text-[25px] font-bold text-[#B8501A] tabular-nums whitespace-nowrap shrink-0">
                      {formatEGP(product.priceEgp)}
                    </span>
                  </div>

                  <p className="text-[14.5px] text-[#3F2E12]/80 leading-relaxed mb-5 flex-1">
                    {product.descriptionAr}
                  </p>

                  {/* Inline Syrup Swatches for customizable stacks */}
                  {product.customizableSyrup && (
                    <div className="mb-5 pt-3 border-t border-[#3F2E12]/10">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[12.5px] font-bold text-[#8A7A5C]">
                          الصوص المختار:{' '}
                          <span className="text-[#3F2E12]">
                            {currentSyrup.nameAr}
                          </span>
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        {SYRUPS.map((syrup) => {
                          const pressed = currentSyrupKey === syrup.key;
                          return (
                            <button
                              key={syrup.key}
                              type="button"
                              aria-label={`اختر صوص ${syrup.nameAr}`}
                              aria-pressed={pressed}
                              onClick={() =>
                                setCardSyrupMap((prev) => ({
                                  ...prev,
                                  [product.id]: syrup.key,
                                }))
                              }
                              className={`w-7 h-7 rounded-full border transition-transform cursor-pointer ${
                                pressed
                                  ? 'ring-2 ring-offset-2 ring-offset-[#FFFBEF] ring-[#3F2E12] scale-105 border-[#3F2E12]/40'
                                  : 'border-[#3F2E12]/25 hover:scale-110'
                              }`}
                              style={{backgroundColor: syrup.color}}
                              title={syrup.nameAr}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Action row */}
                  <div className="flex items-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(product)}
                      className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-[14px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        isAdded
                          ? 'bg-[#3F2E12] text-[#FFFBEF]'
                          : 'bg-[#B8501A] text-[#FFFBEF] hover:bg-[#9D4213]'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>تمت الإضافة</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" />
                          <span>أضف للسلة</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openCustomizeModal(product)}
                      aria-label={`تخصيص ${product.nameAr}`}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl border border-[#3F2E12]/20 text-[13px] font-bold text-[#3F2E12] hover:border-[#B8501A] hover:text-[#B8501A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <SlidersHorizontal className="w-4 h-4" />
                      <span>تخصيص</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 2: Artisanal Syrups Tasting Bar */}
      <section
        id="syrups"
        className="max-w-[1280px] mx-auto px-5 md:px-10 py-20 border-t border-[#3F2E12]/12"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#FFFBEF] rounded-2xl border border-[#3F2E12]/14 p-8">
            <div>
              <p className="text-[13px] font-bold text-[#8A7A5C] mb-2">
                محضرة يومياً في مطبخ ستاكـس
              </p>
              <h2 className="font-ruqaa text-3xl md:text-4xl font-bold text-[#B8501A] mb-4">
                نكهات الصوصات الأربعة
              </h2>
              <p className="text-[15.5px] text-[#3F2E12]/85 leading-relaxed mb-8">
                نختار مكونات طبيعية نقية من عسل البرسيم المصري والفانيليا
                الطبيعية والفراولة الطازجة والكاكاو الداكن لتتشربها طبقات
                البان كيك ببطء.
              </p>
            </div>

            <div className="space-y-4">
              {SYRUPS.map((syrup) => (
                <div
                  key={syrup.key}
                  className="flex items-start gap-4 pb-4 border-b border-[#3F2E12]/10 last:border-b-0 last:pb-0"
                >
                  <span
                    className="w-6 h-6 rounded-full border border-[#3F2E12]/25 shrink-0 mt-1"
                    style={{backgroundColor: syrup.color}}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-bold text-[15.5px] text-[#3F2E12]">
                      {syrup.nameAr}
                    </h3>
                    <p className="text-[13.5px] text-[#8A7A5C] mt-0.5 leading-relaxed">
                      {syrup.noteAr}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FFFBEF] rounded-2xl border border-[#3F2E12]/14 overflow-hidden flex flex-col md:flex-row">
            <div className="md:w-1/2 aspect-[4/3] md:aspect-auto">
              <img
                src="/src/assets/images/product_syrup_trio_1796146292360.jpg"
                alt="مجموعة صوصات ستاكـس الثلاثية"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:w-1/2 p-8 flex flex-col justify-between">
              <div>
                <p className="text-[13px] font-bold text-[#8A7A5C] mb-2">
                  زجاجات منزلية · ٣ × ٢٥٠ مل
                </p>
                <h3 className="font-ruqaa text-3xl font-bold text-[#3F2E12] mb-3">
                  مجموعة الصوصات الثلاثية
                </h3>
                <p className="text-[15px] text-[#3F2E12]/80 leading-relaxed mb-6">
                  احصل على نفس النكهات التي تذوقتها في القصة التفاعلية داخل
                  زجاجات أنيقة محكمة بالشمع لتجربتها في المنزل.
                </p>
              </div>
              <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#3F2E12]/10">
                <div>
                  <div className="font-ruqaa text-3xl font-bold text-[#B8501A] tabular-nums">
                    {formatEGP(290)}
                  </div>
                  <div className="text-[12.5px] font-semibold text-[#8A7A5C]">
                    شامل التغليف الآمن
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    handleQuickAdd(
                      PRODUCTS.find((p) => p.id === 'syrup-trio')!
                    )
                  }
                  className="py-3 px-6 rounded-xl bg-[#B8501A] text-[#FFFBEF] text-[14px] font-bold hover:bg-[#9D4213] transition-colors cursor-pointer whitespace-nowrap"
                >
                  أضف للسلة
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Local Egyptian Payment Methods & Delivery */}
      <section
        id="payments"
        className="max-w-[1280px] mx-auto px-5 md:px-10 py-20 border-t border-[#3F2E12]/12"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-[13px] font-bold text-[#8A7A5C] mb-2">
              دفع محلي مرن بالجنيه المصري (ج.م)
            </p>
            <h2 className="font-ruqaa text-3xl md:text-4xl font-bold text-[#B8501A]">
              خيارات الدفع والتوصيل في مصر
            </h2>
          </div>
          <p className="text-[15px] font-semibold text-[#3F2E12]">
            توصيل مجاني للطلبات فوق{' '}
            <span className="text-[#B8501A] tabular-nums">
              {formatEGP(FREE_DELIVERY_THRESHOLD)}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PAYMENT_METHODS.map((pm, index) => (
            <div
              key={pm.id}
              className="bg-[#FFFBEF] rounded-2xl border border-[#3F2E12]/14 p-6 flex flex-col justify-between"
            >
              <div>
                <div className="text-[12.5px] font-bold text-[#8A7A5C] mb-2 tabular-nums">
                  0{index + 1}. {pm.feeAr}
                </div>
                <h3 className="font-ruqaa text-2xl font-bold text-[#3F2E12] mb-1.5">
                  {pm.nameAr}
                </h3>
                <p className="text-[13px] font-semibold text-[#B8501A] mb-3">
                  {pm.subtitleAr}
                </p>
                <p className="text-[14px] text-[#3F2E12]/80 leading-relaxed">
                  {pm.detailsAr}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#3F2E12]/12 py-10 px-5 md:px-10">
        <div className="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[13.5px] text-[#8A7A5C]">
          <div className="flex items-center gap-3">
            <span className="font-ruqaa text-2xl font-bold text-[#B8501A]">
              ستاكـس
            </span>
            <span>· مخبز البان كيك باللبن الرائب · القاهرة، مصر</span>
          </div>
          <div>جميع الأسعار شاملة الضريبة بالجنيه المصري (ج.م)</div>
        </div>
      </footer>

      {/* Product Customization Modal */}
      {modalProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#3F2E12]/40 backdrop-blur-xs"
          onClick={() => setModalProduct(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`تخصيص ${modalProduct.nameAr}`}
            className="w-full max-w-xl bg-[#FFFBEF] rounded-2xl border border-[#3F2E12]/20 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#3F2E12]/12">
              <h3 className="font-ruqaa text-2xl font-bold text-[#B8501A]">
                {modalProduct.nameAr}
              </h3>
              <button
                type="button"
                onClick={() => setModalProduct(null)}
                aria-label="إغلاق النافذة"
                className="w-9 h-9 rounded-full grid place-items-center text-[#3F2E12] hover:bg-[#F3E9C6] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
              <p className="text-[14.5px] text-[#3F2E12]/85 leading-relaxed">
                {modalProduct.descriptionAr}
              </p>

              {modalProduct.customizableSyrup && (
                <div>
                  <div className="text-[14px] font-bold text-[#3F2E12] mb-2.5">
                    اختر الصوص المفضل
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {SYRUPS.map((syrup) => {
                      const active = modalSyrup === syrup.key;
                      return (
                        <button
                          key={syrup.key}
                          type="button"
                          onClick={() => setModalSyrup(syrup.key)}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-right cursor-pointer transition-colors ${
                            active
                              ? 'border-[#B8501A] bg-[#FAF2D8]'
                              : 'border-[#3F2E12]/15 hover:border-[#3F2E12]/35'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full border border-[#3F2E12]/25 shrink-0"
                            style={{backgroundColor: syrup.color}}
                          />
                          <span className="text-[13.5px] font-bold text-[#3F2E12]">
                            {syrup.nameAr}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <div className="text-[14px] font-bold text-[#3F2E12] mb-2.5">
                  إضافات اختيارية
                </div>
                <div className="space-y-2">
                  {PRODUCT_ADDONS.map((addon) => {
                    const checked = modalAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-xl border text-right cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#B8501A] bg-[#FAF2D8]'
                            : 'border-[#3F2E12]/15 hover:border-[#3F2E12]/35'
                        }`}
                      >
                        <span className="text-[14px] font-semibold text-[#3F2E12]">
                          {addon.nameAr}
                        </span>
                        <span className="text-[13.5px] font-bold text-[#B8501A] tabular-nums">
                          + {formatEGP(addon.priceEgp)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-[#FAF2D8] border-t border-[#3F2E12]/12 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 bg-[#FFFBEF] border border-[#3F2E12]/15 rounded-xl px-2 py-1">
                <button
                  type="button"
                  onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg font-bold text-lg hover:bg-[#F3E9C6] cursor-pointer"
                  aria-label="تقليل الكمية"
                >
                  -
                </button>
                <span className="w-7 text-center font-bold tabular-nums">
                  {modalQty}
                </span>
                <button
                  type="button"
                  onClick={() => setModalQty((q) => q + 1)}
                  className="w-8 h-8 rounded-lg font-bold text-lg hover:bg-[#F3E9C6] cursor-pointer"
                  aria-label="زيادة الكمية"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirmModalAdd}
                className="flex-1 py-3 px-6 rounded-xl bg-[#B8501A] text-[#FFFBEF] font-bold text-[15px] hover:bg-[#9D4213] transition-colors cursor-pointer tabular-nums"
              >
                أضف للسلة ·{' '}
                {formatEGP(
                  (modalProduct.priceEgp +
                    PRODUCT_ADDONS.filter((a) =>
                      modalAddons.includes(a.id)
                    ).reduce((s, a) => s + a.priceEgp, 0)) *
                    modalQty
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
