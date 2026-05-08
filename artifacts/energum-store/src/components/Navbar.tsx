import { Link, useLocation } from "wouter";
import { ShoppingCart, Menu, X, LogOut, User, ChevronDown } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/context/cart";
import { useAuth } from "@/context/auth";
import CartDrawer from "@/components/CartDrawer";
import LoginModal from "@/components/LoginModal";
import logoImg from "@assets/WhatsApp_Image_2026-05-07_at_17.24.16_1778199901589.jpeg";

export default function Navbar() {
  const [location] = useLocation();
  const { totalItems } = useCart();
  const { user, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const links = [
    { href: "/", label: "Accueil" },
    { href: "/products", label: "Produits" },
  ];

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
  };

  return (
    <>
      <nav className="sticky top-0 z-40 border-b border-border/50 bg-background/90 backdrop-blur-md" data-testid="navbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group logo-3d" data-testid="link-logo">
              <img
                src={logoImg}
                alt="ENERGUM"
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-primary/30 group-hover:ring-primary/60 transition-all duration-300"
              />
              <span className="font-black text-xl tracking-tight hidden sm:block">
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
                  className={`nav-link-3d text-sm font-semibold transition-colors hover:text-primary ${location === l.href ? "text-primary" : "text-muted-foreground"}`}
                  data-testid={`link-nav-${l.label.toLowerCase()}`}
                >
                  {l.label}
                </Link>
              ))}
            </div>

            {/* Right */}
            <div className="flex items-center gap-2">
              {/* Cart */}
              <button
                onClick={() => setCartOpen(true)}
                className="cart-btn-3d relative p-2.5 rounded-xl hover:bg-secondary transition-colors"
                data-testid="button-open-cart"
                aria-label="Panier"
              >
                <ShoppingCart className="w-5 h-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-accent text-accent-foreground text-xs font-black flex items-center justify-center" data-testid="text-cart-count">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Auth */}
              {!loading && (
                user ? (
                  <div className="relative">
                    <button
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="login-btn-3d hidden sm:flex items-center gap-2 pl-3 pr-2 py-2 rounded-xl border border-primary/40 bg-primary/10 hover:bg-primary/20 transition-colors text-sm font-bold text-primary"
                      data-testid="button-user-menu"
                    >
                      <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-[10px] font-black text-primary-foreground">
                        {user.name[0].toUpperCase()}
                      </div>
                      <span className="max-w-[80px] truncate">{user.name.split(" ")[0]}</span>
                      <ChevronDown className={`w-3 h-3 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
                    </button>

                    {userMenuOpen && (
                      <div className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-xl shadow-2xl py-2 z-50">
                        <div className="px-4 py-3 border-b border-border">
                          <p className="text-xs text-muted-foreground">Connecté en tant que</p>
                          <p className="text-sm font-bold truncate">{user.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors mt-1"
                          data-testid="button-logout"
                        >
                          <LogOut className="w-4 h-4" />
                          Se déconnecter
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => setLoginOpen(true)}
                    className="login-btn-3d hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl border border-primary/40 bg-primary/10 hover:bg-primary/20 transition-colors text-sm font-bold text-primary"
                    data-testid="button-open-login"
                  >
                    <User className="w-4 h-4" />
                    Connexion
                  </button>
                )
              )}

              {/* Mobile toggle */}
              <button
                className="md:hidden icon-3d p-2 rounded-xl hover:bg-secondary transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
                data-testid="button-mobile-menu"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-border bg-card/95 backdrop-blur-md px-4 py-4 space-y-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setMobileOpen(false)}
                className={`block py-2.5 px-3 rounded-lg text-sm font-semibold transition-colors hover:bg-secondary hover:text-primary ${location === l.href ? "text-primary bg-primary/10" : "text-muted-foreground"}`}
                data-testid={`link-mobile-${l.label.toLowerCase()}`}
              >
                {l.label}
              </Link>
            ))}
            {!loading && !user && (
              <button
                onClick={() => { setMobileOpen(false); setLoginOpen(true); }}
                className="w-full flex items-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold text-primary hover:bg-primary/10 transition-colors"
              >
                <User className="w-4 h-4" />
                Connexion / Inscription
              </button>
            )}
            {!loading && user && (
              <>
                <div className="px-3 py-2 text-xs text-muted-foreground border-t border-border pt-3">
                  Connecté : <span className="font-semibold text-foreground">{user.name}</span>
                </div>
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="w-full flex items-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Se déconnecter
                </button>
              </>
            )}
          </div>
        )}
      </nav>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}
