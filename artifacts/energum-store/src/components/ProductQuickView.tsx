import { useState } from "react";
import { Link } from "wouter";
import { X, ShoppingCart, Check, Truck, Shield, MessageSquare, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart";
import { useToast } from "@/hooks/use-toast";
import { useCreateReview, getGetProductReviewsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Product = {
  id: number;
  name: string;
  slug: string;
  shortDescription: string;
  description?: string;
  price: number;
  originalPrice?: number | null;
  category: string;
  imageUrl: string;
  benefits?: string[];
  reviewCount: number;
  isFeatured: boolean;
};

type Props = {
  product: Product;
  onClose: () => void;
};

const reviewSchema = z.object({
  authorName: z.string().min(2, "Nom requis"),
  rating: z.number().min(1).max(5),
  comment: z.string().min(5, "Commentaire trop court"),
});
type ReviewForm = z.infer<typeof reviewSchema>;

function getCategoryStyle(category: string) {
  switch (category) {
    case "SOMMEIL":
      return { gradient: "from-blue-950 to-blue-900", price: "text-blue-400", badge: "bg-blue-600/90 text-white", btn: "bg-blue-600 hover:bg-blue-500" };
    case "FOCUS":
      return { gradient: "from-orange-950 to-orange-900", price: "text-orange-400", badge: "bg-orange-500/90 text-white", btn: "bg-orange-500 hover:bg-orange-400" };
    default:
      return { gradient: "from-purple-950 to-purple-900", price: "text-purple-400", badge: "bg-purple-600/90 text-white", btn: "bg-purple-600 hover:bg-purple-500" };
  }
}

export default function ProductQuickView({ product, onClose }: Props) {
  const [quantity, setQuantity] = useState(1);
  const [showCommentForm, setShowCommentForm] = useState(false);
  const { addItem } = useCart();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createReview = useCreateReview();
  const style = getCategoryStyle(product.category);

  const form = useForm<ReviewForm>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { authorName: "", rating: 5, comment: "" },
  });

  const handleAddToCart = () => {
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.price,
      quantity,
      imageUrl: product.imageUrl,
      category: product.category,
    });
    toast({ title: "Ajouté au panier ✓", description: `${product.name} x${quantity}` });
    onClose();
  };

  const onSubmitReview = (data: ReviewForm) => {
    createReview.mutate(
      { id: product.id, data },
      {
        onSuccess: () => {
          toast({ title: "Merci pour votre commentaire !" });
          form.reset();
          setShowCommentForm(false);
          queryClient.invalidateQueries({ queryKey: getGetProductReviewsQueryKey(product.id) });
        },
        onError: () => {
          toast({ title: "Erreur", variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-2xl bg-card border border-border rounded-3xl overflow-hidden shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-xl bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-secondary transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid sm:grid-cols-2">
          {/* Image */}
          <div className={`relative min-h-64 flex items-center justify-center bg-gradient-to-br ${style.gradient} p-8`}>
            <span className={`absolute top-3 left-3 text-xs font-bold px-3 py-1 rounded-full ${style.badge}`}>
              {product.category}
            </span>
            <img
              src={product.imageUrl}
              alt={product.name}
              className="max-h-56 w-auto object-contain drop-shadow-xl"
            />
            <div className="absolute bottom-3 left-3 bg-green-600/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <Truck className="w-3 h-3" /> Livraison Gratuite
            </div>
          </div>

          {/* Info */}
          <div className="p-6 flex flex-col gap-4">
            <div>
              <h2 className="text-2xl font-black mb-1">{product.name}</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">{product.shortDescription}</p>
            </div>

            {/* Benefits */}
            {product.benefits && product.benefits.length > 0 && (
              <ul className="space-y-1.5">
                {product.benefits.slice(0, 4).map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${style.price}`} />
                    <span className="text-muted-foreground">{b}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className={`text-3xl font-black ${style.price}`}>{product.price} DH</span>
              {product.originalPrice && (
                <span className="text-muted-foreground line-through text-lg">{product.originalPrice} DH</span>
              )}
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-secondary rounded-xl p-1">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 rounded-lg bg-card flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors font-bold">−</button>
                <span className="w-8 text-center font-bold text-sm">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 rounded-lg bg-card flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors font-bold">+</button>
              </div>
              <Button onClick={handleAddToCart} className={`flex-1 font-bold ${style.btn} text-white`}>
                <ShoppingCart className="w-4 h-4 mr-2" />
                Ajouter — {product.price * quantity} DH
              </Button>
            </div>

            {/* Guarantee */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground bg-primary/5 border border-primary/15 rounded-xl p-3">
              <Shield className="w-4 h-4 text-primary flex-shrink-0" />
              Garantie 30 jours satisfait ou remboursé
            </div>

            {/* Comment button */}
            <button
              onClick={() => setShowCommentForm(!showCommentForm)}
              className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              {showCommentForm ? "Annuler" : "Laisser un commentaire"}
            </button>

            {/* Comment form */}
            {showCommentForm && (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmitReview)} className="space-y-3 border-t border-border pt-3">
                  <FormField
                    control={form.control}
                    name="authorName"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input placeholder="Votre nom" {...field} className="bg-secondary/50 border-border text-sm h-9" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="rating"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button key={star} type="button" onClick={() => field.onChange(star)}>
                                <Star className={`w-5 h-5 ${star <= field.value ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />
                              </button>
                            ))}
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="comment"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Textarea placeholder="Votre commentaire..." {...field} rows={3} className="bg-secondary/50 border-border text-sm resize-none" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" size="sm" className={`w-full ${style.btn} text-white font-bold`} disabled={createReview.isPending}>
                    {createReview.isPending ? "Envoi..." : "Publier"}
                  </Button>
                </form>
              </Form>
            )}

            <Link href={`/products/${product.id}`} onClick={onClose}>
              <span className="text-xs text-muted-foreground hover:text-primary underline-offset-2 hover:underline cursor-pointer">
                Voir la page complète du produit →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
