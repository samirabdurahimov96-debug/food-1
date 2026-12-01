"use client";

import React, { useState } from "react";
import { ShoppingBag, X } from "lucide-react";
import type { MenuItemDTO } from "@/types/domain";
import { useCart } from "@/components/providers/CartProvider";
import { formatRub } from "@/lib/pricing";
import { CartContent } from "@/components/cart/CartContent";

export function MobileCartBar({ upsellItems }: { upsellItems: MenuItemDTO[] }) {
  const { totalItemsCount, subtotal, pulseTick } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="fixed inset-x-4 bottom-4 z-40 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          data-testid="mobile-cart-trigger"
          className="flex h-14 w-full items-center justify-between rounded-2xl bg-[#FFB703] px-5 text-[#141414] shadow-2xl shadow-amber-500/30 transition active:scale-[0.98]"
        >
          <span className="flex items-center gap-2.5 font-display text-sm font-extrabold">
            <ShoppingBag className="h-5 w-5" />
            <span>Корзина</span>
            <span
              key={pulseTick}
              className="animate-badge-pop rounded-full bg-[#141414] px-2 py-0.5 text-xs font-extrabold text-[#FFB703]"
            >
              {totalItemsCount}
            </span>
          </span>
          <span className="font-display text-base font-extrabold">
            {totalItemsCount > 0 ? formatRub(subtotal) : "Пусто"}
          </span>
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end bg-black/75 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
          data-testid="mobile-cart-drawer"
        >
          <div
            className="surface-card relative max-h-[86vh] w-full overflow-y-auto rounded-b-none rounded-t-3xl p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Закрыть корзину"
              data-testid="mobile-cart-close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-elevated)]"
            >
              <X className="h-4 w-4" />
            </button>
            <CartContent
              upsellItems={upsellItems}
              hasCloseButton
              onCheckoutClick={() => setOpen(false)}
            />
          </div>
        </div>
      )}
    </>
  );
}
