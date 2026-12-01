/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useState} from 'react';
import {CartDrawer} from './components/CartDrawer';
import {Navbar} from './components/Navbar';
import {ScrollStory} from './components/ScrollStory';
import {ShopSection} from './components/ShopSection';
import {CartItem} from './data/catalog';

const STORAGE_KEY = 'stacks_eg_cart_v1';

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [badgeBump, setBadgeBump] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    const onScroll = () => {
      const storyEl = document.getElementById('story');
      if (!storyEl) return;
      const rect = storyEl.getBoundingClientRect();
      setScrolledPastHero(rect.bottom <= window.innerHeight + 80);
    };
    window.addEventListener('scroll', onScroll, {passive: true});
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const triggerBump = useCallback(() => {
    setBadgeBump(true);
    window.setTimeout(() => setBadgeBump(false), 300);
  }, []);

  const addItemToCart = useCallback(
    (
      payload: {
        productId: string;
        nameAr: string;
        variantAr: string;
        unitPriceEgp: number;
        quantity: number;
        thumbnail: string;
        isStoryCrop?: boolean;
      },
      openDrawerAfter: boolean
    ) => {
      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (i) => i.cartId === payload.productId
        );
        if (existingIndex !== -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + payload.quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            cartId: payload.productId,
            productId: payload.productId,
            nameAr: payload.nameAr,
            variantAr: payload.variantAr,
            unitPriceEgp: payload.unitPriceEgp,
            quantity: payload.quantity,
            thumbnail: payload.thumbnail,
            isStoryCrop: payload.isStoryCrop,
          },
        ];
      });
      triggerBump();
      if (openDrawerAfter) {
        setCartOpen(true);
      }
    },
    [triggerBump]
  );

  const handleAddFromStory = useCallback(
    (payload: {
      productId: string;
      nameAr: string;
      variantAr: string;
      unitPriceEgp: number;
      thumbnail: string;
    }) => {
      addItemToCart(
        {
          ...payload,
          quantity: 1,
          isStoryCrop: true,
        },
        true
      );
    },
    [addItemToCart]
  );

  const handleAddFromShop = useCallback(
    (payload: {
      productId: string;
      nameAr: string;
      variantAr: string;
      unitPriceEgp: number;
      quantity: number;
      thumbnail: string;
      isStoryCrop?: boolean;
    }) => {
      addItemToCart(payload, false);
    },
    [addItemToCart]
  );

  const handleUpdateQty = useCallback((cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartId === cartId
            ? {...item, quantity: item.quantity + delta}
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const handleRemoveItem = useCallback((cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const handleJumpToShop = useCallback(() => {
    const shopEl = document.getElementById('shop');
    if (shopEl) {
      shopEl.scrollIntoView({behavior: 'smooth'});
    }
  }, []);

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FAF2D8] text-[#3F2E12]">
      <Navbar
        cartCount={totalCount}
        badgeBump={badgeBump}
        onOpenCart={() => setCartOpen(true)}
        scrolledPastHero={scrolledPastHero}
      />

      <main>
        <ScrollStory
          onAddStoryItem={handleAddFromStory}
          onJumpToShop={handleJumpToShop}
        />

        <ShopSection onAddToCart={handleAddFromShop} />
      </main>

      <CartDrawer
        open={cartOpen}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
