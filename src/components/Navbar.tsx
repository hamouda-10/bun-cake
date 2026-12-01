import React from 'react';
import {ShoppingBag} from 'lucide-react';

interface NavbarProps {
  cartCount: number;
  badgeBump: boolean;
  onOpenCart: () => void;
  scrolledPastHero: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  badgeBump,
  onOpenCart,
  scrolledPastHero,
}) => {
  return (
    <header
      className={`fixed top-0 inset-x-0 z-30 transition-colors duration-300 ${
        scrolledPastHero
          ? 'bg-[#FAF2D8]/92 backdrop-blur-md border-b border-[#3F2E12]/12'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-8 px-5 py-3.5 md:px-10 md:py-5">
        {/* Zone 1: Single-element brand wordmark in Ruq'ah calligraphy */}
        <a
          href="#story"
          className="font-ruqaa text-[30px] md:text-[36px] font-bold leading-none text-[#B8501A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8501A]"
        >
          ستاكـس
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="التنقل الرئيسي"
          className="hidden md:flex items-center gap-7 text-[15px] font-semibold text-[#3F2E12]"
        >
          <a
            href="#story"
            className="whitespace-nowrap shrink-0 hover:text-[#B8501A] transition-colors underline-offset-4 hover:underline"
          >
            القصة التفاعلية
          </a>
          <a
            href="#shop"
            className="whitespace-nowrap shrink-0 hover:text-[#B8501A] transition-colors underline-offset-4 hover:underline"
          >
            قائمة المتجر
          </a>
          <a
            href="#syrups"
            className="whitespace-nowrap shrink-0 hover:text-[#B8501A] transition-colors underline-offset-4 hover:underline"
          >
            الصوصات
          </a>
          <a
            href="#payments"
            className="whitespace-nowrap shrink-0 hover:text-[#B8501A] transition-colors underline-offset-4 hover:underline"
          >
            الدفع والتوصيل
          </a>
        </nav>

        {/* Zone 3: Single primary action (Cart button + count pill) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`فتح سلة التسوق (${cartCount} منتجات)`}
            className="flex items-center gap-2.5 text-[15px] md:text-[16px] font-bold text-[#3F2E12] hover:text-[#B8501A] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8501A]"
          >
            <ShoppingBag className="w-4 h-4 text-[#B8501A]" strokeWidth={2.2} />
            <span>السلة</span>
            <span
              className="inline-flex items-center justify-center min-w-[26px] h-[26px] md:min-w-[28px] md:h-[28px] px-1.5 rounded-full bg-[#B8501A] text-[#FFFBEF] text-[13px] font-bold tabular-nums"
              style={{
                transform: badgeBump ? 'scale(1.25)' : 'scale(1)',
                transition: 'transform 0.45s cubic-bezier(0.25, 0.75, 0.2, 1)',
              }}
            >
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
