import { useState } from "react";
import { useLocation } from "wouter";
import { useCreateOrder, useValidateCoupon } from "@workspace/api-client-react";
import { useCart } from "@/context/cart";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Shield,
  Tag,
  CheckCircle,
  XCircle,
  ChevronRight,
  ArrowLeft,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { Link } from "wouter";

const checkoutSchema = z.object({
  customerName: z.string().min(2, "Nom complet requis"),
  customerEmail: z.string().email("Email invalide"),
  customerPhone: z.string().min(8, "Numéro de téléphone requis"),
  shippingAddress: z.string().min(10, "Adresse complète requise"),
});
type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [couponCode, setCouponCode] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponError, setCouponError] = useState("");
  const [couponSuccess, setCouponSuccess] = useState("");

  const createOrder = useCreateOrder();
  const validateCoupon = useValidateCoupon();

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { customerName: "", customerEmail: "", customerPhone: "", shippingAddress: "" },
  });

  const total = Math.max(0, subtotal - discount);

  const handleCouponValidate = () => {
    if (!couponInput.trim()) return;
    setCouponError("");
    setCouponSuccess("");
    validateCoupon.mutate(
      { data: { code: couponInput.trim(), orderTotal: subtotal } },
      {
        onSuccess: (coupon) => {
          setCouponCode(couponInput.trim());
          setDiscount(coupon.discountAmount);
          setCouponSuccess(`Coupon appliqué : -${coupon.discountAmount.toFixed(0)} DH !`);
        },
        onError: (err: unknown) => {
          const message = (err as { data?: { error?: string } })?.data?.error ?? "Coupon invalide ou expiré";
          setCouponError(message);
          setDiscount(0);
          setCouponCode("");
        },
      }
    );
  };

  const removeCoupon = () => {
    setCouponCode("");
    setCouponInput("");
    setDiscount(0);
    setCouponError("");
    setCouponSuccess("");
  };

  const onSubmit = (data: CheckoutForm) => {
    if (items.length === 0) {
      toast({ title: "Panier vide", description: "Ajoutez des produits avant de commander.", variant: "destructive" });
      return;
    }
    createOrder.mutate(
      {
        data: {
          ...data,
          couponCode: couponCode || null,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        },
      },
      {
        onSuccess: (order) => {
          clearCart();
          setLocation(`/orders/${order.id}`);
        },
        onError: () => {
          toast({ title: "Erreur", description: "Impossible de passer la commande.", variant: "destructive" });
        },
      }
    );
  };

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 text-center px-4">
        <ShoppingBag className="w-16 h-16 text-muted-foreground" />
        <div>
          <h1 className="text-2xl font-black mb-2">Votre panier est vide</h1>
          <p className="text-muted-foreground">Ajoutez des produits pour continuer.</p>
        </div>
        <Link href="/products">
          <Button className="font-bold btn-3d">Découvrir nos produits</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="page-checkout">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href="/products"
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary text-sm mb-8 transition-colors"
          data-testid="link-back-from-checkout"
        >
          <ArrowLeft className="w-4 h-4" />
          Continuer mes achats
        </Link>

        <h1 className="text-3xl font-black mb-8">Finaliser ma commande</h1>

        <div className="grid lg:grid-cols-[1fr_400px] gap-10">
          {/* Left: Form */}
          <div className="space-y-6">
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-5">Informations personnelles</h2>
              <Form {...form}>
                <form id="checkout-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nom complet</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Jean Dupont"
                            {...field}
                            data-testid="input-customer-name"
                            className="bg-secondary/50 border-border"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="customerEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="jean@exemple.com"
                              {...field}
                              data-testid="input-customer-email"
                              className="bg-secondary/50 border-border"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="customerPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Téléphone</FormLabel>
                          <FormControl>
                            <Input
                              type="tel"
                              placeholder="+212 6 00 00 00 00"
                              {...field}
                              data-testid="input-customer-phone"
                              className="bg-secondary/50 border-border"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="shippingAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Adresse de livraison</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="123 Rue Mohammed V, Casablanca, Maroc"
                            {...field}
                            rows={3}
                            data-testid="input-shipping-address"
                            className="bg-secondary/50 border-border resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
            </div>

            {/* Coupon */}
            <div className="bg-card border border-border rounded-2xl p-6">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Tag className="w-5 h-5 text-accent" />
                Code promo
              </h2>
              {couponCode ? (
                <div className="flex items-center gap-3 bg-green-950/30 border border-green-800/30 rounded-xl p-3">
                  <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                  <span className="text-green-400 text-sm font-medium flex-1">{couponSuccess}</span>
                  <button
                    onClick={removeCoupon}
                    className="text-muted-foreground hover:text-destructive text-xs"
                    data-testid="button-remove-coupon"
                  >
                    Retirer
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Entrez votre code promo"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === "Enter" && handleCouponValidate()}
                    className="flex-1 bg-secondary/50 border-border uppercase"
                    data-testid="input-coupon-code"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCouponValidate}
                    disabled={validateCoupon.isPending || !couponInput.trim()}
                    data-testid="button-validate-coupon"
                  >
                    {validateCoupon.isPending ? "..." : "Appliquer"}
                  </Button>
                </div>
              )}
              {couponError && (
                <div className="flex items-center gap-2 mt-2 text-destructive text-sm">
                  <XCircle className="w-4 h-4 flex-shrink-0" />
                  <span data-testid="text-coupon-error">{couponError}</span>
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-3">
                Essayez <span className="text-primary font-mono font-bold">WELCOME15</span> pour -15% •{" "}
                <span className="text-primary font-mono font-bold">ENERGUM10</span> pour -10%
              </p>
            </div>

            {/* Free shipping + guarantee */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-3 bg-green-950/20 border border-green-800/30 rounded-xl p-4">
                <Truck className="w-6 h-6 text-green-400 flex-shrink-0" />
                <div>
                  <p className="font-bold text-sm text-green-400">Livraison Gratuite</p>
                  <p className="text-xs text-muted-foreground">Partout au Maroc — 2 à 4 jours</p>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-xl p-4">
                <Shield className="w-6 h-6 text-primary flex-shrink-0" />
                <div>
                  <p className="font-bold text-sm">Garantie 30 Jours</p>
                  <p className="text-xs text-muted-foreground">Satisfait ou remboursé</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Order summary */}
          <div>
            <div className="bg-card border border-border rounded-2xl p-6 sticky top-20">
              <h2 className="text-lg font-bold mb-5">Récapitulatif</h2>

              <div className="space-y-3 mb-5">
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center justify-between text-sm"
                    data-testid={`order-item-${item.productId}`}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full flex-shrink-0 ${
                          item.category === "SOMMEIL" ? "bg-blue-500" : "bg-orange-500"
                        }`}
                      />
                      <span className="text-muted-foreground truncate max-w-[180px]">
                        {item.productName} x{item.quantity}
                      </span>
                    </div>
                    <span className="font-medium ml-2">{item.price * item.quantity} DH</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Sous-total</span>
                  <span data-testid="text-subtotal">{subtotal} DH</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-sm text-green-400">
                    <span>Réduction ({couponCode})</span>
                    <span data-testid="text-discount">-{discount.toFixed(0)} DH</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Livraison</span>
                  <span className="text-green-400 font-bold">Gratuite 🚚</span>
                </div>
              </div>

              <div className="border-t border-border mt-4 pt-4 flex justify-between font-black text-xl">
                <span>Total</span>
                <span className="text-primary" data-testid="text-total">{total.toFixed(0)} DH</span>
              </div>

              <Button
                type="submit"
                form="checkout-form"
                className="w-full mt-6 h-12 text-base font-bold btn-3d"
                disabled={createOrder.isPending}
                data-testid="button-place-order"
              >
                {createOrder.isPending ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Commander maintenant
                    <ChevronRight className="w-5 h-5 ml-1" />
                  </>
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center mt-3">
                Paiement sécurisé — Livraison gratuite 2-4 jours
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
