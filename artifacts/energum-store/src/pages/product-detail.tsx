import { useState } from "react";
import { useRoute, Link } from "wouter";
import {
  useGetProduct,
  useGetProductReviews,
  useCreateReview,
  getGetProductQueryKey,
  getGetProductReviewsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCart } from "@/context/cart";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import StarRating from "@/components/StarRating";
import { Shield, ChevronLeft, ShoppingCart, Plus, Minus, Check, Star } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const reviewSchema = z.object({
  authorName: z.string().min(2, "Nom requis"),
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, "Commentaire trop court (min 10 caracteres)"),
});

type ReviewForm = z.infer<typeof reviewSchema>;

export default function ProductDetailPage() {
  const [, params] = useRoute("/products/:id");
  const id = parseInt(params?.id ?? "0", 10);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useGetProduct(id, {
    query: { enabled: !!id, queryKey: getGetProductQueryKey(id) },
  });
  const { data: reviews } = useGetProductReviews(id, {
    query: { enabled: !!id, queryKey: getGetProductReviewsQueryKey(id) },
  });
  const createReview = useCreateReview();

  const form = useForm<ReviewForm>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { authorName: "", rating: 5, comment: "" },
  });

  const isSommeil = product?.category === "SOMMEIL";

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.price,
      quantity,
      imageUrl: product.imageUrl,
      category: product.category,
    });
    toast({ title: "Ajouté au panier", description: `${product.name} x${quantity} ajoute.` });
  };

  const onSubmitReview = (data: ReviewForm) => {
    createReview.mutate(
      { id, data },
      {
        onSuccess: () => {
          toast({ title: "Merci pour votre avis !" });
          form.reset();
          queryClient.invalidateQueries({ queryKey: getGetProductReviewsQueryKey(id) });
          queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(id) });
        },
        onError: () => {
          toast({ title: "Erreur", description: "Impossible d'envoyer l'avis.", variant: "destructive" });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-2 gap-12">
          <div className="h-96 rounded-2xl bg-card animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 bg-card rounded animate-pulse" />
            <div className="h-4 w-1/2 bg-card rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-40">
        <p className="text-muted-foreground">Produit introuvable.</p>
        <Link href="/products"><Button className="mt-4">Retour aux produits</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="page-product-detail">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <Link href="/products" className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary text-sm mb-8 transition-colors" data-testid="link-back-products">
          <ChevronLeft className="w-4 h-4" />
          Retour aux produits
        </Link>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Image */}
          <div className={`relative rounded-3xl overflow-hidden flex items-center justify-center min-h-80 ${isSommeil ? "bg-gradient-to-br from-blue-950 to-blue-900" : "bg-gradient-to-br from-orange-950 to-orange-900"}`} data-testid="img-wrapper">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="max-h-80 w-auto object-contain p-8"
              data-testid="img-product-detail"
            />
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${isSommeil ? "bg-blue-600/20 text-blue-400" : "bg-orange-500/20 text-orange-400"}`}>
                {product.category}
              </span>
              <h1 className="text-4xl font-black mt-3 mb-2" data-testid="text-product-name">{product.name}</h1>
              {product.averageRating && (
                <div className="flex items-center gap-2">
                  <StarRating rating={product.averageRating} />
                  <span className="text-sm text-muted-foreground">{product.averageRating.toFixed(1)} ({product.reviewCount} avis)</span>
                </div>
              )}
            </div>

            <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">{product.description}</p>

            {/* Benefits */}
            <div className="space-y-2">
              <h3 className="font-bold">Benefices</h3>
              <ul className="space-y-2">
                {product.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isSommeil ? "text-blue-400" : "text-orange-400"}`} />
                    <span className="text-muted-foreground">{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className={`text-4xl font-black ${isSommeil ? "text-blue-400" : "text-orange-400"}`} data-testid="text-price">
                {product.price.toFixed(2)} €
              </span>
              {product.originalPrice && (
                <span className="text-xl text-muted-foreground line-through">{product.originalPrice.toFixed(2)} €</span>
              )}
            </div>

            {/* Quantity + Add to cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-secondary rounded-xl p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-9 h-9 rounded-lg bg-card flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  data-testid="button-decrease-quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-bold" data-testid="text-quantity">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-9 h-9 rounded-lg bg-card flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  data-testid="button-increase-quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <Button
                onClick={handleAddToCart}
                className={`flex-1 h-11 font-bold ${isSommeil ? "bg-blue-600 hover:bg-blue-500" : "bg-orange-500 hover:bg-orange-400"}`}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Ajouter au panier — {(product.price * quantity).toFixed(2)} €
              </Button>
            </div>

            {/* Guarantee */}
            <div className="flex items-center gap-3 bg-card border border-border rounded-xl p-4">
              <Shield className="w-6 h-6 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm font-bold">Garantie 30 Jours Satisfait ou Rembourse</p>
                <p className="text-xs text-muted-foreground">Essayez sans risque. Remboursement integral, sans conditions.</p>
              </div>
            </div>

            {/* Ingredients */}
            {product.ingredients && (
              <details className="bg-card border border-border rounded-xl p-4">
                <summary className="font-bold cursor-pointer text-sm">Ingredients</summary>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{product.ingredients}</p>
              </details>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-16 grid lg:grid-cols-2 gap-12">
          {/* Review list */}
          <div>
            <h2 className="text-2xl font-black mb-6">Avis clients ({reviews?.length ?? 0})</h2>
            {(!reviews || reviews.length === 0) ? (
              <p className="text-muted-foreground">Aucun avis encore. Soyez le premier !</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div key={r.id} className="bg-card border border-border rounded-xl p-5" data-testid={`review-${r.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                          {r.authorName[0]}
                        </div>
                        <span className="font-semibold text-sm">{r.authorName}</span>
                        {r.verifiedPurchase && (
                          <span className="text-xs text-green-400 font-medium">Achat verifie</span>
                        )}
                      </div>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{r.comment}</p>
                    <p className="text-xs text-muted-foreground mt-2">{new Date(r.createdAt).toLocaleDateString("fr-FR")}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Review form */}
          <div>
            <h2 className="text-2xl font-black mb-6">Laisser un avis</h2>
            <div className="bg-card border border-border rounded-2xl p-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmitReview)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="authorName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Votre nom</FormLabel>
                        <FormControl>
                          <Input placeholder="Jean Dupont" {...field} data-testid="input-review-name" className="bg-secondary/50 border-border" />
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
                        <FormLabel>Note</FormLabel>
                        <FormControl>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => field.onChange(star)}
                                className="p-1"
                                data-testid={`button-star-${star}`}
                              >
                                <Star className={`w-6 h-6 ${star <= field.value ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />
                              </button>
                            ))}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="comment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commentaire</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Partagez votre experience avec ce produit..."
                            {...field}
                            rows={4}
                            data-testid="input-review-comment"
                            className="bg-secondary/50 border-border resize-none"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={createReview.isPending}
                    data-testid="button-submit-review"
                  >
                    {createReview.isPending ? "Envoi en cours..." : "Publier mon avis"}
                  </Button>
                </form>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
