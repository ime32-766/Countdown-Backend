import { Link, useLocation } from "wouter";
import { ShoppingCart, Zap, Menu, X } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/cart";
import CartDrawer from "@/components/CartDrawer";

export default function Navbar() {
  const [location] = useLocation();
  const { totalItems } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  const links = [
    { href: "/", label: "Accueil" },
    { href: "/products", label: "Produits" },
  ];

  return (
    <>
      <nav className="sticky top-0 z-40 border-b border-border/50 bg-background/90 backdrop-blur-md" data-testid="navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group" data-testid="link-logo">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary-foreground fill-primary-foreground" />
              </div>
              <span className="font-black text-xl tracking-tight">
                <span className="text-primary">ENER</span>
                <span className="text-accent">GUM</span>
              </span>
            </Link>

            {/* Desktop nav */}
            <div className="hidden md:flex items-center gap-6">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`text-sm font-medium transition-colors hover:text-primary ${location === l.href ? "text-primary" : "text-muted-foreground"}`}
                  data-testid={`link-nav-${l.label.toLowerCase()}`}
                >
                  {l.label}
                </Link>
              ))}
            </div>

            {/* Right side */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 rounded-lg hover:bg-secondary transition-colors"
                data-testid="button-open-cart"
                aria-label="Panier"
              >
                <ShoppingCart className="w-5 h-5 text-foreground" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent text-accent-foreground text-xs font-bold flex items-center justify-center" data-testid="text-cart-count">
                    {totalItems}
                  </span>
                )}
              </button>
              <button
                className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
                data-testid="button-mobile-menu"
                aria-label="Menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-card px-4 py-3 space-y-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className={`block py-2 text-sm font-medium transition-colors hover:text-primary ${location === l.href ? "text-primary" : "text-muted-foreground"}`}
                data-testid={`link-mobile-${l.label.toLowerCase()}`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </nav>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
