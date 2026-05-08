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
import {
  Shield,
  ChevronLeft,
  ShoppingCart,
  Plus,
  Minus,
  Check,
  Star,
  Truck,
  BookOpen,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const reviewSchema = z.object({
  authorName: z.string().min(2, "Nom requis"),
  rating: z.number().min(1).max(5),
  comment: z.string().min(10, "Commentaire trop court (min 10 caractères)"),
});
type ReviewForm = z.infer<typeof reviewSchema>;

type ProductWithUsage = {
  id: number;
  name: string;
  category: string;
  description: string;
  imageUrl: string;
  price: number;
  originalPrice?: number | null;
  benefits: string[];
  ingredients?: string | null;
  usageInstructions?: string | null;
  averageRating?: number | null;
  reviewCount: number;
};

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

  const productWithUsage = product as unknown as ProductWithUsage | undefined;
  const isSommeil = productWithUsage?.category === "SOMMEIL";

  const handleAddToCart = () => {
    if (!productWithUsage) return;
    addItem({
      productId: productWithUsage.id,
      productName: productWithUsage.name,
      price: productWithUsage.price,
      quantity,
      imageUrl: productWithUsage.imageUrl,
      category: productWithUsage.category,
    });
    toast({ title: "Ajouté au panier ✓", description: `${productWithUsage.name} x${quantity} — ${(productWithUsage.price * quantity)} DH` });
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

  if (!productWithUsage) {
    return (
      <div className="text-center py-40">
        <p className="text-muted-foreground">Produit introuvable.</p>
        <Link href="/products"><Button className="mt-4">Retour aux produits</Button></Link>
      </div>
    );
  }

  // Build usage steps from DB field or fallback
  const usageSteps: { step: string; text: string; icon: string }[] = isSommeil
    ? [
        { step: "1", text: "تناول 2 حبة مضغ (Gummies) قبل 30 دقيقة من النوم", icon: "🕙" },
        { step: "2", text: "مع كوب كامل من الماء لامتصاص أفضل", icon: "💧" },
        { step: "3", text: "لا تتجاوز الجرعة اليومية الموصى بها (2 حبة)", icon: "⚠️" },
        { step: "4", text: "نتائج مثلى بعد 2-3 أسابيع من الاستخدام المنتظم", icon: "✨" },
      ]
    : [
        { step: "1", text: "تناول 2 حبة مضغ (Gummies) صباحاً مع وجبة الإفطار", icon: "🌅" },
        { step: "2", text: "مع كوب كامل من الماء لامتصاص أفضل", icon: "💧" },
        { step: "3", text: "لا تتجاوز الجرعة اليومية الموصى بها (2 حبة)", icon: "⚠️" },
        { step: "4", text: "تجنب تناوله بعد الساعة 4 مساءً لضمان نوم هادئ", icon: "🚫" },
      ];

  return (
    <div className="min-h-screen" data-testid="page-product-detail">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <Link
          href="/products"
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary text-sm mb-8 transition-colors"
          data-testid="link-back-products"
        >
          <ChevronLeft className="w-4 h-4" />
          Retour aux produits
        </Link>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Image */}
          <div
            className={`relative rounded-3xl overflow-hidden flex items-center justify-center min-h-80 card-3d ${isSommeil ? "" : "card-3d-orange"} ${
              isSommeil
                ? "bg-gradient-to-br from-blue-950 to-blue-900"
                : "bg-gradient-to-br from-orange-950 to-orange-900"
            }`}
            data-testid="img-wrapper"
          >
            <img
              src={productWithUsage.imageUrl}
              alt={productWithUsage.name}
              className="max-h-80 w-auto object-contain p-8 transition-transform duration-500 hover:scale-110"
              data-testid="img-product-detail"
            />
            {/* Free shipping badge */}
            <div className="absolute bottom-4 left-4 flex items-center gap-1.5 bg-green-600/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1.5 rounded-full">
              <Truck className="w-3.5 h-3.5" />
              Livraison Gratuite
            </div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  isSommeil ? "bg-blue-600/20 text-blue-400" : "bg-orange-500/20 text-orange-400"
                }`}
              >
                {productWithUsage.category}
              </span>
              <h1 className="text-4xl font-black mt-3 mb-2" data-testid="text-product-name">
                {productWithUsage.name}
              </h1>
              {productWithUsage.averageRating != null && (
                <div className="flex items-center gap-2">
                  <StarRating rating={productWithUsage.averageRating} />
                  <span className="text-sm text-muted-foreground">
                    {productWithUsage.averageRating.toFixed(1)} ({productWithUsage.reviewCount} avis)
                  </span>
                </div>
              )}
            </div>

            <p className="text-muted-foreground leading-relaxed" data-testid="text-product-description">
              {productWithUsage.description}
            </p>

            {/* Benefits */}
            <div className="space-y-2">
              <h3 className="font-bold">Bénéfices</h3>
              <ul className="space-y-2">
                {productWithUsage.benefits.map((b, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check
                      className={`w-4 h-4 mt-0.5 flex-shrink-0 ${
                        isSommeil ? "text-blue-400" : "text-orange-400"
                      }`}
                    />
                    <span className="text-muted-foreground">{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span
                className={`text-4xl font-black ${isSommeil ? "text-blue-400" : "text-orange-400"}`}
                data-testid="text-price"
              >
                {productWithUsage.price} DH
              </span>
              {productWithUsage.originalPrice && (
                <span className="text-xl text-muted-foreground line-through">
                  {productWithUsage.originalPrice} DH
                </span>
              )}
            </div>

            {/* Quantity + Add to cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 bg-secondary rounded-xl p-1">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="icon-3d w-9 h-9 rounded-lg bg-card flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  data-testid="button-decrease-quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center font-bold" data-testid="text-quantity">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="icon-3d w-9 h-9 rounded-lg bg-card flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                  data-testid="button-increase-quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <Button
                onClick={handleAddToCart}
                className={`flex-1 h-11 font-bold btn-3d ${
                  isSommeil
                    ? "bg-blue-600 hover:bg-blue-500"
                    : "btn-3d-orange bg-orange-500 hover:bg-orange-400"
                }`}
                data-testid="button-add-to-cart"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                Ajouter au panier — {productWithUsage.price * quantity} DH
              </Button>
            </div>

            {/* Free shipping + guarantee */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 bg-green-950/30 border border-green-800/30 rounded-xl p-3">
                <Truck className="w-5 h-5 text-green-400 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-green-400">Livraison Gratuite</p>
                  <p className="text-xs text-muted-foreground">2-4 jours ouvrables</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-xl p-3">
                <Shield className="w-5 h-5 text-primary flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-primary">Garantie 30 Jours</p>
                  <p className="text-xs text-muted-foreground">Satisfait ou remboursé</p>
                </div>
              </div>
            </div>

            {/* Ingredients */}
            {productWithUsage.ingredients && (
              <details className="bg-card border border-border rounded-xl p-4">
                <summary className="font-bold cursor-pointer text-sm">Ingrédients</summary>
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                  {productWithUsage.ingredients}
                </p>
              </details>
            )}
          </div>
        </div>

        {/* ── طريقة الاستعمال ── */}
        <div className="mt-14">
          <div className="bg-card border border-border rounded-2xl p-7">
            <div className="flex items-center gap-3 mb-6">
              <div
                className={`icon-3d ${isSommeil ? "" : "icon-3d-orange"} w-10 h-10 rounded-xl flex items-center justify-center text-xl ${
                  isSommeil ? "bg-blue-900/60 border border-blue-700/40" : "bg-orange-900/60 border border-orange-700/40"
                }`}
              >
                <BookOpen className={`w-5 h-5 ${isSommeil ? "text-blue-400" : "text-orange-400"}`} />
              </div>
              <div>
                <h2 className="text-2xl font-black">طريقة الاستعمال</h2>
                <p className="text-sm text-muted-foreground">Mode d'emploi — {productWithUsage.name}</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-4">
                {usageSteps.map((s) => (
                  <div key={s.step} className="flex items-start gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 mt-0.5 ${
                        isSommeil
                          ? "bg-blue-900/60 border border-blue-700/40 text-blue-400"
                          : "bg-orange-900/60 border border-orange-700/40 text-orange-400"
                      }`}
                    >
                      {s.step}
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="text-lg">{s.icon}</span>
                      <p className="text-sm text-muted-foreground leading-relaxed" dir="rtl">
                        {s.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div
                className={`rounded-xl p-5 ${
                  isSommeil
                    ? "bg-blue-950/30 border border-blue-900/40"
                    : "bg-orange-950/30 border border-orange-900/40"
                }`}
              >
                <h4 className={`font-bold text-sm mb-3 ${isSommeil ? "text-blue-400" : "text-orange-400"}`}>
                  نصائح للحصول على أفضل النتائج
                </h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {isSommeil ? (
                    <>
                      <li dir="rtl">✓ حافظ على روتين نوم منتظم</li>
                      <li dir="rtl">✓ تجنب الشاشات قبل النوم بساعة</li>
                      <li dir="rtl">✓ اشرب كميات كافية من الماء يومياً</li>
                      <li dir="rtl">✓ استخدم المنتج بانتظام لمدة 30 يوماً</li>
                    </>
                  ) : (
                    <>
                      <li dir="rtl">✓ تناول وجبة إفطار متوازنة</li>
                      <li dir="rtl">✓ قلل من المشتتات أثناء العمل</li>
                      <li dir="rtl">✓ اشرب كميات كافية من الماء يومياً</li>
                      <li dir="rtl">✓ مارس التمارين الرياضية بانتظام</li>
                    </>
                  )}
                </ul>
              </div>
            </div>

            <div
              className={`mt-5 p-3 rounded-xl text-xs ${
                isSommeil
                  ? "bg-blue-950/30 border border-blue-900/40 text-blue-300"
                  : "bg-orange-950/30 border border-orange-900/40 text-orange-300"
              }`}
            >
              <p dir="rtl">
                ⚠️ <strong>تحذير:</strong> مكمل غذائي مخصص للبالغين فوق 18 سنة. يُحفظ بعيداً عن متناول الأطفال.
                لا يُغني عن الدواء أو العلاج الطبي. استشر طبيبك قبل الاستخدام في حالة الحمل أو الرضاعة.
              </p>
            </div>
          </div>
        </div>

        {/* ── Reviews ── */}
        <div className="mt-14 grid lg:grid-cols-2 gap-12">
          {/* Review list */}
          <div>
            <h2 className="text-2xl font-black mb-6">
              Avis clients ({reviews?.length ?? 0})
            </h2>
            {!reviews || reviews.length === 0 ? (
              <p className="text-muted-foreground">Aucun avis encore. Soyez le premier !</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((r) => (
                  <div
                    key={r.id}
                    className="feature-3d bg-card border border-border rounded-xl p-5 cursor-default"
                    data-testid={`review-${r.id}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                          {r.authorName[0]}
                        </div>
                        <span className="font-semibold text-sm">{r.authorName}</span>
                        {r.verifiedPurchase && (
                          <span className="text-xs text-green-400 font-medium">Achat vérifié</span>
                        )}
                      </div>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{r.comment}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(r.createdAt).toLocaleDateString("fr-FR")}
                    </p>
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
                          <Input
                            placeholder="Jean Dupont"
                            {...field}
                            data-testid="input-review-name"
                            className="bg-secondary/50 border-border"
                          />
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
                                className="icon-3d p-1"
                                data-testid={`button-star-${star}`}
                              >
                                <Star
                                  className={`w-6 h-6 ${
                                    star <= field.value ? "fill-yellow-400 text-yellow-400" : "text-muted"
                                  }`}
                                />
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
                            placeholder="Partagez votre expérience avec ce produit..."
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
                    className="w-full btn-3d"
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
