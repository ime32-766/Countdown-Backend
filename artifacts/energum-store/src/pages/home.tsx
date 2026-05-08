import { useState, useEffect } from "react";
import { Link } from "wouter";
import {
  useGetProducts,
  useGetActivePromotion,
  useGetStoreStats,
  getGetActivePromotionQueryKey,
} from "@workspace/api-client-react";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Truck,
  Award,
  Clock,
  Moon,
  Sun,
  ChevronRight,
  Users,
  MessageSquare,
  X,
  Zap,
} from "lucide-react";
import productImage from "@assets/WhatsApp_Image_2026-05-07_at_16.54.29_1778198481507.jpeg";

function pad(n: number) {
  return String(n).padStart(2, "0");
}
function getTimeLeft(endsAt: string) {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return null;
  const s = Math.floor(diff / 1000);
  return { hours: Math.floor(s / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

export default function HomePage() {
  const { data: products } = useGetProducts({ featured: true });
  const { data: promotion } = useGetActivePromotion({
    query: { queryKey: getGetActivePromotionQueryKey() },
  });
  const { data: stats } = useGetStoreStats();
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number } | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  useEffect(() => {
    if (!promotion) return;
    const update = () => setTimeLeft(getTimeLeft(promotion.endsAt));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [promotion]);

  return (
    <div className="overflow-hidden">
      {/* ── HERO ── */}
      <section className="relative min-h-[90vh] flex items-center" data-testid="section-hero">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-background to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(217_91%_60%_/_0.15),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(28_95%_55%_/_0.08),transparent_60%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 text-sm text-primary font-medium">
              <Zap className="w-4 h-4 fill-primary" />
              100% Naturel — Livraison Gratuite au Maroc
            </div>

            <h1 className="text-5xl sm:text-6xl font-black leading-tight tracking-tight" data-testid="text-hero-title">
              <span className="block text-foreground">Optimisez</span>
              <span className="block gradient-text-blue">votre Sommeil</span>
              <span className="block text-foreground">&amp; votre</span>
              <span className="block gradient-text-orange">Focus</span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
              ENERGUM propose deux formules scientifiquement développées pour transformer votre bien-être.
              Gummies 100% naturels — <span className="text-foreground font-semibold">299 DH / flacon</span>.
            </p>

            {/* Countdown */}
            {promotion && timeLeft && (
              <div className="bg-card border border-border rounded-2xl p-5 space-y-3" data-testid="countdown-section">
                <div className="flex items-center gap-2 text-sm font-semibold text-accent">
                  <Clock className="w-4 h-4" />
                  <span>{promotion.title}</span>
                  {promotion.discountPercentage && (
                    <span className="ml-auto bg-accent text-accent-foreground px-2 py-0.5 rounded-full text-xs">
                      -{promotion.discountPercentage}%
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{promotion.description}</p>
                <div className="flex items-center gap-3">
                  <div className="countdown-digit" data-testid="countdown-hours">{pad(timeLeft.hours)}</div>
                  <span className="text-2xl font-black text-muted-foreground">:</span>
                  <div className="countdown-digit" data-testid="countdown-minutes">{pad(timeLeft.minutes)}</div>
                  <span className="text-2xl font-black text-muted-foreground">:</span>
                  <div className="countdown-digit" data-testid="countdown-seconds">{pad(timeLeft.seconds)}</div>
                </div>
                <p className="text-xs text-muted-foreground">Heures : Minutes : Secondes</p>
              </div>
            )}

            <div className="flex flex-wrap gap-4">
              <Link href="/products">
                <Button
                  size="lg"
                  className="btn-3d h-12 px-8 text-base font-bold bg-primary hover:bg-primary/90"
                  data-testid="button-hero-shop"
                >
                  Découvrir nos produits
                  <ChevronRight className="w-5 h-5 ml-1" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Hero image */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-transparent to-orange-500/10 rounded-3xl blur-2xl" />
            <img
              src={productImage}
              alt="ENERGUM SOMMEIL et FOCUS"
              className="relative z-10 max-w-full w-auto max-h-[500px] object-contain drop-shadow-2xl transition-transform duration-700 hover:scale-105"
              data-testid="img-hero-product"
            />
          </div>
        </div>
      </section>

      {/* ── TRUST STATS ── */}
      {stats && (
        <section className="border-y border-border bg-card/50" data-testid="section-stats">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
              {[
                { icon: Users, value: stats.satisfiedCustomers.toLocaleString("fr-FR") + "+", label: "Clients satisfaits" },
                { icon: Award, value: stats.averageRating.toFixed(1) + "/5", label: "Note moyenne" },
                { icon: Shield, value: stats.guaranteeDays + " jours", label: "Garantie satisfait" },
                { icon: Truck, value: "Gratuite", label: "Livraison partout" },
              ].map((s, i) => (
                <div key={i} className="feature-3d space-y-2 p-4 rounded-xl cursor-default" data-testid={`stat-${i}`}>
                  <s.icon className="w-7 h-7 text-primary mx-auto" />
                  <div className="text-2xl font-black text-foreground">{s.value}</div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── FEATURED PRODUCTS ── */}
      <section className="py-20" data-testid="section-featured">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Nos Produits</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Deux formules complémentaires pour couvrir tous vos besoins.
              Chaque flacon — <span className="text-primary font-bold">299 DH</span>.
            </p>
          </div>

          {products && products.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-8 max-w-3xl mx-auto">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-8 max-w-3xl mx-auto">
              {[0, 1].map((i) => (
                <div key={i} className="bg-card border border-border rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          )}

          <div className="text-center mt-8">
            <Link href="/products">
              <Button variant="outline" size="lg" className="font-bold" data-testid="button-view-all">
                Voir tous les produits
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── WHY ENERGUM ── */}
      <section className="py-20 bg-card/30" data-testid="section-why">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Pourquoi ENERGUM ?</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Moon, title: "Sommeil Réparateur", desc: "SOMMEIL favorise l'endormissement et améliore la qualité de votre sommeil profond.", color: "text-blue-400" },
              { icon: Sun, title: "Concentration Optimale", desc: "FOCUS booste votre énergie, concentration et clarté mentale tout au long de la journée.", color: "text-orange-400" },
              { icon: Shield, title: "100% Naturel", desc: "Formules à base d'ingrédients naturels, sans dépendance et sans effets secondaires.", color: "text-green-400" },
              { icon: Award, title: "Cliniquement Testé", desc: "Nos gummies sont formulés selon les dernières recherches en nutrithérapie.", color: "text-purple-400" },
              { icon: Truck, title: "Livraison Gratuite", desc: "Livraison express gratuite partout au Maroc et dans le monde sous 2-4 jours ouvrables.", color: "text-primary" },
              { icon: Clock, title: "Garantie 30 Jours", desc: "Pas satisfait ? Nous vous remboursons intégralement sans conditions.", color: "text-accent" },
            ].map((f, i) => (
              <div
                key={i}
                className="feature-3d bg-card border border-border rounded-2xl p-6 hover:border-primary/30 cursor-default"
                data-testid={`feature-${i}`}
              >
                <f.icon className={`w-8 h-8 ${f.color} mb-4`} />
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW TO USE ── */}
      <section className="py-20" data-testid="section-how-to-use">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-3">طريقة الاستعمال</h2>
            <p className="text-muted-foreground">Comment utiliser nos produits pour des résultats optimaux</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-8">
            {/* SOMMEIL */}
            <div className="feature-3d bg-card border border-border rounded-2xl p-7 hover:border-blue-500/40 cursor-default">
              <div className="flex items-center gap-3 mb-5">
                <div className="icon-3d w-12 h-12 rounded-xl bg-blue-900/60 flex items-center justify-center text-2xl border border-blue-700/40">
                  🌙
                </div>
                <div>
                  <h3 className="font-black text-xl text-blue-400">ENERGUM SOMMEIL</h3>
                  <span className="text-xs text-muted-foreground">طريقة الاستعمال</span>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { step: "1", text: "تناول 2 حبة مضغ (Gummies) قبل 30 دقيقة من النوم", icon: "🕙" },
                  { step: "2", text: "مع كوب كامل من الماء لامتصاص أفضل", icon: "💧" },
                  { step: "3", text: "لا تتجاوز الجرعة اليومية الموصى بها (2 حبة)", icon: "⚠️" },
                  { step: "4", text: "نتائج مثلى بعد 2-3 أسابيع من الاستخدام المنتظم", icon: "✨" },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-blue-900/60 border border-blue-700/40 flex items-center justify-center text-xs font-black text-blue-400 flex-shrink-0 mt-0.5">
                      {s.step}
                    </div>
                    <div className="flex items-start gap-2">
                      <span>{s.icon}</span>
                      <p className="text-sm text-muted-foreground leading-relaxed" dir="rtl">{s.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 bg-blue-950/30 border border-blue-900/40 rounded-xl p-3 text-xs text-blue-300">
                <p dir="rtl">⚠️ مخصص للاستعمال من سن 13 سنة فأكثر. يُحفظ بعيداً عن متناول الأطفال دون 13 سنة.</p>
              </div>
            </div>

            {/* FOCUS */}
            <div className="feature-3d bg-card border border-border rounded-2xl p-7 hover:border-orange-500/40 cursor-default">
              <div className="flex items-center gap-3 mb-5">
                <div className="icon-3d icon-3d-orange w-12 h-12 rounded-xl bg-orange-900/60 flex items-center justify-center text-2xl border border-orange-700/40">
                  ⚡
                </div>
                <div>
                  <h3 className="font-black text-xl text-orange-400">ENERGUM FOCUS</h3>
                  <span className="text-xs text-muted-foreground">طريقة الاستعمال</span>
                </div>
              </div>
              <div className="space-y-4">
                {[
                  { step: "1", text: "تناول 2 حبة مضغ (Gummies) صباحاً مع وجبة الإفطار", icon: "🌅" },
                  { step: "2", text: "مع كوب كامل من الماء لامتصاص أفضل", icon: "💧" },
                  { step: "3", text: "لا تتجاوز الجرعة اليومية الموصى بها (2 حبة)", icon: "⚠️" },
                  { step: "4", text: "تجنب تناوله بعد الساعة 4 مساءً لضمان نوم هادئ", icon: "🚫" },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-orange-900/60 border border-orange-700/40 flex items-center justify-center text-xs font-black text-orange-400 flex-shrink-0 mt-0.5">
                      {s.step}
                    </div>
                    <div className="flex items-start gap-2">
                      <span>{s.icon}</span>
                      <p className="text-sm text-muted-foreground leading-relaxed" dir="rtl">{s.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-5 bg-orange-950/30 border border-orange-900/40 rounded-xl p-3 text-xs text-orange-300">
                <p dir="rtl">⚠️ مخصص للاستعمال من سن 13 سنة فأكثر. يُحفظ في مكان بارد وجاف بعيداً عن متناول الأطفال دون 13 سنة.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── REVIEWS CTA ── */}
      <section className="py-20 bg-card/30" data-testid="section-reviews">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <button
            onClick={() => setShowReviewModal(true)}
            className="inline-flex flex-col items-center gap-4 group"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/10 border border-primary/30 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
              <MessageSquare className="w-8 h-8 text-primary" />
            </div>
            <span className="text-4xl font-black group-hover:text-primary transition-colors">Donnez votre avis</span>
          </button>
          <p className="text-muted-foreground text-lg mt-4 max-w-xl mx-auto">
            Cliquez pour partager votre expérience avec nos produits.
          </p>
        </div>
      </section>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setShowReviewModal(false)}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-card border border-border rounded-3xl p-7 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowReviewModal(false)} className="absolute top-4 right-4 w-8 h-8 rounded-xl bg-secondary flex items-center justify-center hover:bg-border transition-colors">
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-black">Laisser un commentaire</h3>
                <p className="text-xs text-muted-foreground">Sur quel produit ?</p>
              </div>
            </div>
            <Link href="/products" onClick={() => setShowReviewModal(false)}>
              <Button className="w-full btn-3d font-bold">
                Choisir un produit et commenter
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* ── GUARANTEE ── */}
      <section className="py-20 bg-gradient-to-r from-blue-950/50 to-background" data-testid="section-guarantee">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="icon-3d inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 mb-6">
            <Shield className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-4xl font-black mb-4">Garantie 30 Jours</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Nous sommes tellement convaincus de l'efficacité de nos produits que nous vous offrons une garantie
            satisfait ou remboursé de <strong className="text-foreground">30 jours</strong>. Aucune question posée.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            {["Remboursement intégral", "Sans conditions", "Retour simple", "Support réactif"].map((b, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center">
                  <span className="text-primary text-xs font-bold">✓</span>
                </div>
                <span>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-20" data-testid="section-cta">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-black mb-4">Prêt à transformer votre bien-être ?</h2>
          <p className="text-muted-foreground text-lg mb-8">
            Rejoignez des milliers de clients qui ont déjà amélioré leur qualité de vie.
          </p>
          <Link href="/products">
            <Button size="lg" className="btn-3d h-12 px-10 text-base font-bold" data-testid="button-cta-shop">
              Commander maintenant
              <ChevronRight className="w-5 h-5 ml-1" />
            </Button>
          </Link>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border bg-card/50 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-3">
            <img src="/logo.jpeg" alt="ENERGUM" className="w-6 h-6 rounded-full object-cover" />
            <span className="font-black text-foreground">
              <span className="text-primary">ENER</span><span className="text-accent">GUM</span>
            </span>
          </div>
          <p>© 2025 ENERGUM. Tous droits réservés. Compléments alimentaires.</p>
          <p className="mt-1">Produit non médicamenteux — Ne remplace pas un traitement médical.</p>
          <p className="mt-2 text-green-400 font-medium">🚚 Livraison gratuite partout au Maroc</p>
        </div>
      </footer>
    </div>
  );
}
