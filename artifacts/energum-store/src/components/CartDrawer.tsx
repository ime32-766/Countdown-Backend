import { useCart } from "@/context/cart";
import { Link } from "wouter";
import { X, ShoppingBag, Trash2, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = { open: boolean; onClose: () => void };

export default function CartDrawer({ open, onClose }: Props) {
  const { items, removeItem, updateQuantity, subtotal, totalItems } = useCart();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex" data-testid="cart-drawer">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-md bg-card border-l border-border flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-primary" />
            <h2 className="font-bold text-lg">Mon Panier</h2>
            {totalItems > 0 && (
              <span className="text-sm text-muted-foreground">({totalItems} article{totalItems > 1 ? "s" : ""})</span>
            )}
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-secondary transition-colors" data-testid="button-close-cart">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <ShoppingBag className="w-16 h-16 text-muted-foreground mb-4" />
              <p className="text-muted-foreground font-medium">Votre panier est vide</p>
              <p className="text-sm text-muted-foreground mt-1">Ajoutez des produits pour commencer</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex gap-3 bg-secondary/30 rounded-xl p-3" data-testid={`cart-item-${item.productId}`}>
                <div
                  className={`w-16 h-16 rounded-lg flex-shrink-0 flex items-center justify-center text-2xl ${item.category === "SOMMEIL" ? "bg-blue-900/50" : "bg-orange-900/50"}`}
                >
                  {item.category === "SOMMEIL" ? "🌙" : "⚡"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{item.productName}</p>
                  <p className="text-primary font-bold">{item.price.toFixed(2)} €</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      className="w-6 h-6 rounded-md bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                      data-testid={`button-decrease-${item.productId}`}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-bold text-sm w-6 text-center" data-testid={`text-quantity-${item.productId}`}>{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      className="w-6 h-6 rounded-md bg-secondary flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                      data-testid={`button-increase-${item.productId}`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <button
                  onClick={() => removeItem(item.productId)}
                  className="text-muted-foreground hover:text-destructive transition-colors self-start mt-1"
                  data-testid={`button-remove-${item.productId}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="p-5 border-t border-border space-y-4">
            <div className="flex items-center justify-between font-bold text-lg">
              <span>Sous-total</span>
              <span className="text-primary" data-testid="text-cart-subtotal">{subtotal.toFixed(2)} €</span>
            </div>
            <p className="text-xs text-muted-foreground">Livraison et codes promo calculés au checkout</p>
            <Link href="/checkout" onClick={onClose}>
              <Button className="w-full h-12 text-base font-bold" data-testid="button-go-checkout">
                Commander maintenant
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
