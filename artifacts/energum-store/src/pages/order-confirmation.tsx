import { useRoute, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { CheckCircle, Package, Shield, Home } from "lucide-react";

export default function OrderConfirmationPage() {
  const [, params] = useRoute("/orders/:id");
  const id = parseInt(params?.id ?? "0", 10);

  const { data: order, isLoading } = useGetOrder(id, {
    query: { enabled: !!id, queryKey: getGetOrderQueryKey(id) },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-40">
        <p className="text-muted-foreground">Commande introuvable.</p>
        <Link href="/"><Button className="mt-4">Retour accueil</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" data-testid="page-order-confirmation">
      <div className="max-w-lg w-full text-center">
        {/* Success icon */}
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-500/10 border-2 border-green-500/30 mb-8">
          <CheckCircle className="w-12 h-12 text-green-400" />
        </div>

        <h1 className="text-4xl font-black mb-3" data-testid="text-order-success">Commande confirmee !</h1>
        <p className="text-muted-foreground text-lg mb-8">
          Merci pour votre commande, <span className="text-foreground font-semibold">{order.customerName}</span> ! Nous preparons votre colis.
        </p>

        {/* Order summary */}
        <div className="bg-card border border-border rounded-2xl p-6 text-left mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Package className="w-5 h-5 text-primary" />
            <h2 className="font-bold">Commande #{order.id}</h2>
          </div>

          <div className="space-y-2 text-sm mb-4">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between" data-testid={`confirm-item-${i}`}>
                <span className="text-muted-foreground">{item.productName} x{item.quantity}</span>
                <span className="font-medium">{item.totalPrice.toFixed(2)} €</span>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-3 space-y-1 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Sous-total</span>
              <span>{order.subtotal.toFixed(2)} €</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-green-400">
                <span>Reduction {order.couponCode && `(${order.couponCode})`}</span>
                <span>-{order.discountAmount.toFixed(2)} €</span>
              </div>
            )}
            <div className="flex justify-between font-black text-base pt-1">
              <span>Total paye</span>
              <span className="text-primary" data-testid="text-order-total">{order.total.toFixed(2)} €</span>
            </div>
          </div>

          <div className="border-t border-border mt-4 pt-4 space-y-1 text-sm text-muted-foreground">
            <p><span className="font-medium text-foreground">Email :</span> {order.customerEmail}</p>
            <p><span className="font-medium text-foreground">Livraison :</span> {order.shippingAddress}</p>
          </div>
        </div>

        {/* Guarantee reminder */}
        <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-xl p-4 mb-8 text-left">
          <Shield className="w-6 h-6 text-primary flex-shrink-0" />
          <p className="text-sm text-muted-foreground">
            Rappel : vous beneficiez d'une <span className="text-foreground font-semibold">garantie 30 jours satisfait ou rembourse</span>.
          </p>
        </div>

        <Link href="/">
          <Button className="gap-2 font-bold" data-testid="button-go-home">
            <Home className="w-4 h-4" />
            Retour a l'accueil
          </Button>
        </Link>
      </div>
    </div>
  );
}
