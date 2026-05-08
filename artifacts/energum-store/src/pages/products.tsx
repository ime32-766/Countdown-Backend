import { useState } from "react";
import { useGetProducts } from "@workspace/api-client-react";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal, ShieldCheck } from "lucide-react";

type Category = "all" | "SOMMEIL" | "FOCUS" | "PACK";

export default function ProductsPage() {
  const [category, setCategory] = useState<Category>("all");
  const [search, setSearch] = useState("");

  const { data: products, isLoading } = useGetProducts(
    category !== "all" ? { category } : {}
  );

  const filtered = (products ?? []).filter((p) =>
    search === "" ||
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.shortDescription.toLowerCase().includes(search.toLowerCase())
  );

  const filterButtons: { value: Category; label: string }[] = [
    { value: "all", label: "Tous" },
    { value: "SOMMEIL", label: "Sommeil" },
    { value: "FOCUS", label: "Focus" },
    { value: "PACK", label: "Pack Duo" },
  ];

  return (
    <div className="min-h-screen" data-testid="page-products">
      {/* Header */}
      <div className="border-b border-border bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-black mb-2">Nos Produits</h1>
          <p className="text-muted-foreground text-lg">
            Deux formules scientifiquement développées pour votre bien-être
          </p>
          {/* Age notice */}
          <div className="mt-4 inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-sm font-semibold px-4 py-2 rounded-full">
            <ShieldCheck className="w-4 h-4" />
            Recommandé pour les personnes de 13 ans et plus
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="search"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-secondary/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              data-testid="input-search"
            />
          </div>

          {/* Category filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
            {filterButtons.map(({ value, label }) => (
              <Button
                key={value}
                variant={category === value ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory(value)}
                className={`font-semibold ${
                  value === "SOMMEIL" && category === value
                    ? "bg-blue-600 hover:bg-blue-500 border-blue-600"
                    : value === "FOCUS" && category === value
                    ? "bg-orange-500 hover:bg-orange-400 border-orange-500"
                    : value === "PACK" && category === value
                    ? "bg-purple-600 hover:bg-purple-500 border-purple-600"
                    : ""
                }`}
                data-testid={`button-filter-${value}`}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>

        {/* Product grid */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-card border border-border rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">Aucun produit trouvé.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
