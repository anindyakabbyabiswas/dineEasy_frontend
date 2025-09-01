"use client";

import { CartSummary } from "@/components/customer/cart-summary"
import { ThemeToggle } from "@/components/theme-toggle"

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 flex">
          <a href="/" className="flex items-center space-x-2">
            <span className="font-bold inline-block">DineEasy</span>
          </a>
        </div>
        <nav className="flex flex-1">
          <ul className="flex flex-1 items-center justify-end space-x-2">
            <li>
              <CartSummary />
            </li>
            <li>
              <ThemeToggle />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
