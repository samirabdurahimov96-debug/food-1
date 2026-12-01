"use client";

import React from "react";
import type { MenuItemDTO } from "@/types/domain";
import { CartContent } from "@/components/cart/CartContent";

export function CartSidebar({ upsellItems }: { upsellItems: MenuItemDTO[] }) {
  return (
    <aside
      data-testid="desktop-cart-sidebar"
      className="hidden lg:block"
    >
      <div className="surface-card sticky top-20 flex max-h-[calc(100vh-5.5rem)] flex-col overflow-y-auto p-4 shadow-xl">
        <CartContent upsellItems={upsellItems} />
      </div>
    </aside>
  );
}
