import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useGetProducts, useGetActivePromotion, useGetStoreStats, getGetActivePromotionQueryKey } from "@workspace/api-client-react";
import ProductCard from "@/components/ProductCard";
import StarRating from "@/components/StarRating";
import { Button } from "@/components/ui/button";
import { Shield, Truck, Award, Clock, Zap, Moon, Sun, ChevronRight, Users, Star } from "lucide-react";
import productImage from "@assets/WhatsApp_Image_2026-05-07_at_16.54.29_1778198481507.jpeg";

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function getTimeLeft(endsAt: string) {
  const diff = new Date(endsAt).getTime() - Date.now();
  if (diff <= 0) return null;
  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { hours, minutes, seconds };
}

const testimonials = [
  { name: "Sophie M.", rating: 5, comment: "ENERGUM SOMMEIL a transformé mes nuits. Je me réveille reposée et pleine d'énergie !", product: "SOMMEIL", location: "Paris" },
  { name: "Karim B.", rating: 5, comment: "FOCUS me donne la concentration dont j'ai besoin pour mes journées de travail intense.", product: "FOCUS", location: "Lyon" },
  { name: "Marie-Claire D.", rating: 5, comment: "Produit naturel et efficace. Je recommande vivement ENERGUM SOMMEIL pour retrouver un sommeil profond.", product: "SOMMEIL", location: "Marseille" },
  { name: "Thomas R.", rating: 4, comment: "FOCUS est devenu indispensable dans ma routine du matin. Concentration et clarté mentale garanties.", product: "FOCUS", location: "Bordeaux" },
];

export default function HomePage() {
  const { data: products } = useGetProducts({ featured: true });
  const { data: promotion } = useGetActivePromotion({ query: { queryKey: getGetActivePromotionQueryKey() } });
  const { data: stats } = useGetStoreStats();
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number } | null>(null);

  useEffect(() => {
    if (!promotion) return;
    const update = () => setTimeLeft(getTimeLeft(promotion.endsAt));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [promotion]);

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative min-h-[90vh] flex items-center" data-testid="section-hero">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-950 via-background to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(217_91%_60%_/_0.15),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,hsl(28_95%_55%_/_0.08),transparent_60%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 text-sm text-primary font-medium">
              <Zap className="w-4 h-4 fill-primary" />
              100% Naturel — Sans Dependance
            </div>
            <h1 className="text-5xl sm:text-6xl font-black leading-tight tracking-tight" data-testid="text-hero-title">
              <span className="block text-foreground">Optimisez</span>
              <span className="block gradient-text-blue">votre Sommeil</span>
              <span className="block text-foreground">&amp; votre</span>
              <span className="block gradient-text-orange">Focus</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
              ENERGUM propose deux formules scientifiquement developpees pour transformer votre bien-etre. Gummies 100% naturels pour une recuperation nocturne et une concentration optimale.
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
                <Button size="lg" className="h-12 px-8 text-base font-bold bg-primary hover:bg-primary/90" data-testid="button-hero-shop">
                  Decouvrir nos produits
                  <ChevronRight className="w-5 h-5 ml-1" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Right — product image */}
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-transparent to-orange-500/10 rounded-3xl blur-2xl" />
            <img
              src={productImage}
              alt="ENERGUM SOMMEIL et FOCUS"
              className="relative z-10 max-w-full w-auto max-h-[500px] object-contain drop-shadow-2xl"
              data-testid="img-hero-product"
            />
          </div>
        </div>
      </section>

      {/* TRUST STATS */}
      {stats && (
        <section className="border-y border-border bg-card/50" data-testid="section-stats">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
              {[
                { icon: Users, value: stats.satisfiedCustomers.toLocaleString("fr-FR") + "+", label: "Clients satisfaits" },
                { icon: Star, value: stats.averageRating.toFixed(1) + "/5", label: "Note moyenne" },
                { icon: Shield, value: stats.guaranteeDays + " jours", label: "Garantie satisfait" },
                { icon: Award, value: "100%", label: "Ingredients naturels" },
              ].map((s, i) => (
                <div key={i} className="space-y-2" data-testid={`stat-${i}`}>
                  <s.icon className="w-7 h-7 text-primary mx-auto" />
                  <div className="text-2xl font-black text-foreground">{s.value}</div>
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FEATURED PRODUCTS */}
      <section className="py-20" data-testid="section-featured">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Nos Produits</h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Deux formules complementaires pour couvrir tous vos besoins : recuperation nocturne et performance diurne.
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
              {/* Skeleton */}
              {[0, 1].map((i) => (
                <div key={i} className="bg-card border border-border rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          )}
          <div className="text-center mt-10">
            <Link href="/products">
              <Button variant="outline" size="lg" className="font-bold" data-testid="button-view-all">
                Voir tous les produits
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* WHY ENERGUM */}
      <section className="py-20 bg-card/30" data-testid="section-why">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Pourquoi ENERGUM ?</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Moon, title: "Sommeil Reparateur", desc: "SOMMEIL favorise l'endormissement et ameliore la qualite de votre sommeil profond.", color: "text-blue-400" },
              { icon: Sun, title: "Concentration Optimale", desc: "FOCUS booste votre energie, concentration et clarte mentale tout au long de la journee.", color: "text-orange-400" },
              { icon: Shield, title: "100% Naturel", desc: "Formules a base d'ingredients naturels, sans dependance et sans effets secondaires.", color: "text-green-400" },
              { icon: Award, title: "Cliniquement Teste", desc: "Nos gummies sont formules selon les dernieres recherches en nutritherapie.", color: "text-purple-400" },
              { icon: Truck, title: "Livraison Rapide", desc: "Livraison express partout en France et en Europe sous 2-4 jours ouvrables.", color: "text-primary" },
              { icon: Clock, title: "Garantie 30 Jours", desc: "Pas satisfait ? Nous vous remboursons integralement sans conditions.", color: "text-accent" },
            ].map((f, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-6 hover:border-primary/30 transition-colors" data-testid={`feature-${i}`}>
                <f.icon className={`w-8 h-8 ${f.color} mb-4`} />
                <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* REVIEWS */}
      <section className="py-20" data-testid="section-reviews">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-black mb-4">Ce que disent nos clients</h2>
            <StarRating rating={4.9} />
            <p className="text-muted-foreground mt-2">Plus de 1500 avis verifies</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {testimonials.map((t, i) => (
              <div key={i} className="bg-card border border-border rounded-2xl p-5" data-testid={`review-${i}`}>
                <StarRating rating={t.rating} size="sm" />
                <p className="text-sm text-muted-foreground mt-3 leading-relaxed italic">"{t.comment}"</p>
                <div className="mt-4 pt-4 border-t border-border flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${t.product === "SOMMEIL" ? "bg-blue-900 text-blue-300" : "bg-orange-900 text-orange-300"}`}>
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.location}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GUARANTEE SECTION */}
      <section className="py-20 bg-gradient-to-r from-blue-950/50 to-background" data-testid="section-guarantee">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 mb-6">
            <Shield className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-4xl font-black mb-4">Garantie 30 Jours</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Nous sommes tellement convaincus de l'efficacite de nos produits que nous vous offrons une garantie satisfait ou rembourse de 30 jours. Aucune question posee.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            {["Remboursement integral", "Sans conditions", "Retour simple", "Support reactif"].map((b, i) => (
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

      {/* CTA */}
      <section className="py-20" data-testid="section-cta">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-black mb-4">Pret a transformer votre bien-etre ?</h2>
          <p className="text-muted-foreground text-lg mb-8">Rejoignez des milliers de clients qui ont deja ameliore leur qualite de vie.</p>
          <Link href="/products">
            <Button size="lg" className="h-12 px-10 text-base font-bold" data-testid="button-cta-shop">
              Commander maintenant
              <ChevronRight className="w-5 h-5 ml-1" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card/50 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-primary fill-primary" />
            <span className="font-black text-foreground">
              <span className="text-primary">ENER</span><span className="text-accent">GUM</span>
            </span>
          </div>
          <p>© 2025 ENERGUM. Tous droits reserves. Complementaires alimentaires.</p>
          <p className="mt-1">Produit non medicamenteux — Ne remplace pas un traitement medical.</p>
        </div>
      </footer>
    </div>
  );
}
