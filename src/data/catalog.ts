export type StillKey = 'hero' | 'honey' | 'vanilla' | 'straw' | 'cocoa' | 'three' | 'seated';
export type SyrupKey = 'honey' | 'vanilla' | 'straw' | 'cocoa';
export type BeatKey = 'hero' | 'turn' | 'two' | 'more' | 'told' | 'none';
export type CategoryKey = 'all' | 'stacks' | 'boxes' | 'syrups';
export type PaymentMethodId = 'cod' | 'vodafone' | 'instapay' | 'card';

export const STILLS: Record<StillKey, string> = {
  hero: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064826_180e5be9-7b69-4397-b0bd-d42953e9bc8b.png&w=1920&q=85',
  honey: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064900_a814f648-5361-4144-8702-5565b0a058fe.png&w=1920&q=85',
  vanilla: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064938_9e351d09-258e-4b7c-bfef-c8ab63ce88c9.png&w=1920&q=85',
  straw: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064942_0eb4000d-6ed7-41c4-87c4-7c9a757fc0c6.png&w=1920&q=85',
  cocoa: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064946_f0d3ce72-1fae-423a-8000-889dd3cceae5.png&w=1920&q=85',
  three: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_064950_55427a9a-006f-4ddd-a99f-02659141874a.png&w=1920&q=85',
  seated: 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261201_065031_edb169b4-37d5-4e4e-bb5f-94a23adad1b4.png&w=1920&q=85',
};

export interface ClipMeta {
  id: 'c1' | 'c2' | 'c3';
  url: string;
  lastFrame: number;
  startStill: StillKey;
  endStill: StillKey;
}

export const CLIPS: ClipMeta[] = [
  {
    id: 'c1',
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261201_071946_40ed96f8-fbe7-46a9-96bd-b30b1275eb54.mp4',
    lastFrame: 105,
    startStill: 'hero',
    endStill: 'honey',
  },
  {
    id: 'c2',
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261201_065031_63806a5c-4d8e-455c-b359-1b564cb85bdd.mp4',
    lastFrame: 72,
    startStill: 'honey',
    endStill: 'three',
  },
  {
    id: 'c3',
    url: 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261201_065112_8bec2082-ad59-4ac7-9821-9ae353a54f5c.mp4',
    lastFrame: 70,
    startStill: 'three',
    endStill: 'seated',
  },
];

export interface SegmentDef {
  key: 'hero' | 'c1' | 'turn' | 'two' | 'c2' | 'more' | 'c3' | 'told';
  length: number;
  start: number;
  end: number;
}

const RAW_SEGMENTS: Array<{key: SegmentDef['key']; length: number}> = [
  {key: 'hero', length: 0.35},
  {key: 'c1', length: 2.6},
  {key: 'turn', length: 1.0},
  {key: 'two', length: 1.8},
  {key: 'c2', length: 1.5},
  {key: 'more', length: 1.8},
  {key: 'c3', length: 1.4},
  {key: 'told', length: 0.9},
];

let cursor = 0;
export const SEGMENTS: SegmentDef[] = RAW_SEGMENTS.map((seg) => {
  const start = cursor;
  const end = cursor + seg.length;
  cursor = end;
  return {...seg, start, end};
});

export const TOTAL_SCREENS = cursor; // 11.35

export interface SyrupOption {
  key: SyrupKey;
  nameAr: string;
  noteAr: string;
  color: string;
  still: StillKey;
}

export const SYRUPS: SyrupOption[] = [
  {
    key: 'honey',
    nameAr: 'عسل طبيعي',
    noteAr: 'عسل زهر البرسيم المصري الدافئ مع زبدة طبيعية ذائبة',
    color: '#F2C13F',
    still: 'honey',
  },
  {
    key: 'vanilla',
    nameAr: 'كريمة فانيليا',
    noteAr: 'جليز الفانيليا المخملي بحبوب الفانيليا المدغشقرية',
    color: '#E9D9C6',
    still: 'vanilla',
  },
  {
    key: 'straw',
    nameAr: 'صوص فراولة',
    noteAr: 'كمبوت الفراولة الطازجة المعتق مع لمسة سكر قصب ناعم',
    color: '#F4ACBB',
    still: 'straw',
  },
  {
    key: 'cocoa',
    nameAr: 'كاكاو ومابل',
    noteAr: 'شوكولاتة داكنة ممزوجة بشراب القيقب الفاخر',
    color: '#8D5433',
    still: 'cocoa',
  },
];

export interface HotspotDef {
  id: 'top' | 'mid' | 'bot';
  x: number;
  y: number;
  yMin: number;
  yMax: number;
  labelAr: string;
  pillAr: string;
}

export const HOTSPOTS: HotspotDef[] = [
  {
    id: 'top',
    x: 1112,
    y: 470,
    yMin: 360,
    yMax: 578,
    labelAr: 'القرص العلوي',
    pillAr: 'طازج من على الصاج',
  },
  {
    id: 'mid',
    x: 770,
    y: 640,
    yMin: 578,
    yMax: 688,
    labelAr: 'القرص الأوسط',
    pillAr: 'قرص باللبن الرائب',
  },
  {
    id: 'bot',
    x: 1150,
    y: 752,
    yMin: 688,
    yMax: 800,
    labelAr: 'القرص السفلي',
    pillAr: 'مُشرب بالعسل الذهبي',
  },
];

export interface ProductAddon {
  id: string;
  nameAr: string;
  priceEgp: number;
}

export const PRODUCT_ADDONS: ProductAddon[] = [
  {id: 'butter', nameAr: 'زبدة مملحة إضافية', priceEgp: 25},
  {id: 'pistachio', nameAr: 'رشة فستق حلبي محمص', priceEgp: 45},
  {id: 'extra_round', nameAr: 'قرص بان كيك إضافي', priceEgp: 55},
];

export interface ProductItem {
  id: string;
  nameAr: string;
  category: Exclude<CategoryKey, 'all'>;
  categoryLabelAr: string;
  servingAr: string;
  descriptionAr: string;
  priceEgp: number;
  image: string;
  isStoryCrop?: boolean;
  customizableSyrup?: boolean;
  badgeText?: string;
}

export const PRODUCTS: ProductItem[] = [
  {
    id: 'stacks-two',
    nameAr: 'ستاكـس الثنائي الكلاسيكي',
    category: 'stacks',
    categoryLabelAr: 'أطباق البان كيك',
    servingAr: 'قرصان سميكان · يكفي فرد',
    descriptionAr: 'قرصان من البان كيك الهش باللبن الرائب على الصاج الحديدي، يُقدمان مع زبدة طازجة واختيارك من صوصاتنا الأربعة.',
    priceEgp: 185,
    image: STILLS.honey,
    isStoryCrop: true,
    customizableSyrup: true,
    badgeText: 'الأكثر طلباً',
  },
  {
    id: 'stacks-three',
    nameAr: 'ستاكـس الثلاثي الفاخر',
    category: 'stacks',
    categoryLabelAr: 'أطباق البان كيك',
    servingAr: '٣ أقراص دافئة · وجبة مشبعة',
    descriptionAr: 'ثلاث طبقات متتالية من البان كيك باللبن الرائب، تتخللها الزبدة المذابة وطبقة مضاعفة من العسل الذهبي.',
    priceEgp: 245,
    image: STILLS.three,
    isStoryCrop: true,
    customizableSyrup: true,
    badgeText: 'اختيار الشيف',
  },
  {
    id: 'mini-pistachio',
    nameAr: 'ميني بان كيك بالفستق والعسل',
    category: 'boxes',
    categoryLabelAr: 'ميني وبوكسات',
    servingAr: '١٢ قطعة هشة · مشاركة أو فردي',
    descriptionAr: 'قطع ميني بان كيك ذهبية مخبوزة طازجة، مغطاة بعسل الزهور المصري الدافئ والفستق الحلبي المجروش.',
    priceEgp: 165,
    image: '/src/assets/images/product_mini_pancakes_1796146290905.jpg',
  },
  {
    id: 'choco-hazelnut',
    nameAr: 'ستاكـس شوكولاتة البندق البلجيكية',
    category: 'stacks',
    categoryLabelAr: 'أطباق البان كيك',
    servingAr: '٣ أقراص · بندق محمص',
    descriptionAr: 'طبقات غنية مغمورة بكريمة الشوكولاتة البلجيكية الدافئة مع حبات البندق المحمص ورشة سكر ناعم.',
    priceEgp: 235,
    image: '/src/assets/images/product_chocolate_hazelnut_1796146290039.jpg',
  },
  {
    id: 'lotus-caramel',
    nameAr: 'ستاكـس كراميل اللوتس المملح',
    category: 'stacks',
    categoryLabelAr: 'أطباق البان كيك',
    servingAr: '٣ أقراص · كراميل وبسكويت',
    descriptionAr: 'بان كيك باللبن الرائب محشو بكريمة بسكويت اللوتس المتبلة مع صوص الكراميل المملح وقطع اللوتس المقرمشة.',
    priceEgp: 225,
    image: '/src/assets/images/product_lotus_caramel_1796146290405.jpg',
  },
  {
    id: 'berry-mascarpone',
    nameAr: 'ستاكـس التوت وكريمة الفانيليا',
    category: 'stacks',
    categoryLabelAr: 'أطباق البان كيك',
    servingAr: '٣ أقراص · فواكه طازجة',
    descriptionAr: 'طبقات خفيفة محشوة بكريمة المسكربوني بالفانيليا، مع شرائح الفراولة الطازجة والتوت الأزرق وصوص التوت الأحمر.',
    priceEgp: 215,
    image: '/src/assets/images/product_berry_ricotta_1796146292537.jpg',
  },
  {
    id: 'family-brunch-box',
    nameAr: 'بوكس العائلة والبرنش',
    category: 'boxes',
    categoryLabelAr: 'ميني وبوكسات',
    servingAr: '١٢ قرصاً · ٤ برطمانات صوص',
    descriptionAr: 'صندوق التجمعات المتكامل: ١٢ قرص بان كيك ساخن مع فواكه التوت الطازجة و٤ برطمانات زجاجية من العسل والفانيليا والفراولة والشوكولاتة.',
    priceEgp: 540,
    image: '/src/assets/images/product_family_brunch_box_1796146292540.jpg',
    badgeText: 'يكفي ٤ أفراد',
  },
  {
    id: 'syrup-trio',
    nameAr: 'مجموعة صوصات ستاكـس الثلاثية',
    category: 'syrups',
    categoryLabelAr: 'الصوصات والإضافات',
    servingAr: '٣ زجاجات × ٢٥٠ مل',
    descriptionAr: 'ثلاث زجاجات زجاجية محكمة بالشمع: عسل البرسيم الصافي، صوص الكاكاو والمابل، وكمبوت الفراولة الطبيعي.',
    priceEgp: 290,
    image: '/src/assets/images/product_syrup_trio_1796146292360.jpg',
  },
];

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  nameAr: string;
  subtitleAr: string;
  detailsAr: string;
  feeAr: string;
}

export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  {
    id: 'vodafone',
    nameAr: 'المحافظ الإلكترونية المصرية',
    subtitleAr: 'فودافون كاش · أورنج كاش · اتصالات · WE Pay',
    detailsAr: 'تحويل لحظي مباشر بالجنيه المصري عبر رقم المحفظة أو رمز الدفع السريع بدون أي عمولة إضافية.',
    feeAr: 'بدون رسوم إضافية',
  },
  {
    id: 'instapay',
    nameAr: 'إنستا باي (InstaPay)',
    subtitleAr: 'تحويل بنكي لحظي · 24/7',
    detailsAr: 'ادفع فوراً من تطبيق إنستا باي عبر عنوان الدفع (IPA) الخاص بمخبز ستاكـس واستلم تأكيداً فورياً.',
    feeAr: 'تأكيد فوري',
  },
  {
    id: 'card',
    nameAr: 'البطاقات البنكية وميزة',
    subtitleAr: 'بطاقة ميزة المحلية · Visa · Mastercard',
    detailsAr: 'بوابة دفع محلية مشفرة تدعم بطاقات ميزة والخصم المباشر والائتمان الصادرة من جميع البنوك المصرية.',
    feeAr: 'حماية بنكية كاملة',
  },
  {
    id: 'cod',
    nameAr: 'الدفع عند الاستلام',
    subtitleAr: 'كاش أو ماكينة الدفع مع المندوب',
    detailsAr: 'استلم طلبك ساخناً حتى باب المنزل وادفع للمندوب نقداً بالجنيه المصري أو ببطاقتك البنكية.',
    feeAr: 'متاح في القاهرة والجيزة والإسكندرية',
  },
];

export const GOVERNORATES = [
  {name: 'القاهرة (المعادي · الزمالك · مدينة نصر · التجمع)', fee: 35, eta: '35 - 45 دقيقة'},
  {name: 'الجيزة (المهندسين · الدقي · الشيخ زايد · أكتوبر)', fee: 40, eta: '40 - 55 دقيقة'},
  {name: 'الإسكندرية (سموحة · كفر عبده · رشدي)', fee: 45, eta: '45 - 60 دقيقة'},
  {name: 'محافظات أخرى (توصيل مبرد للبوكسات والصوصات)', fee: 65, eta: 'خلال 24 ساعة'},
];

export const FREE_DELIVERY_THRESHOLD = 450;

export function formatEGP(amount: number): string {
  return `${amount.toLocaleString('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })} ج.م`;
}

export interface CartItem {
  cartId: string;
  productId: string;
  nameAr: string;
  variantAr: string;
  unitPriceEgp: number;
  quantity: number;
  thumbnail: string;
  isStoryCrop?: boolean;
}
