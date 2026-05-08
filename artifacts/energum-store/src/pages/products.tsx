import { useState } from "react";
import { useGetProducts } from "@workspace/api-client-react";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal } from "lucide-react";

type Category = "all" | "SOMMEIL" | "FOCUS";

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

  return (
    <div className="min-h-screen" data-testid="page-products">
      {/* Header */}
      <div className="border-b border-border bg-card/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-black mb-2">Nos Produits</h1>
          <p className="text-muted-foreground text-lg">
            Deux formules scientifiquement developpees pour votre bien-etre
          </p>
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
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
            {(["all", "SOMMEIL", "FOCUS"] as Category[]).map((c) => (
              <Button
                key={c}
                variant={category === c ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory(c)}
                className={`font-semibold ${c === "SOMMEIL" && category === c ? "bg-blue-600 hover:bg-blue-500 border-blue-600" : c === "FOCUS" && category === c ? "bg-orange-500 hover:bg-orange-400 border-orange-500" : ""}`}
                data-testid={`button-filter-${c}`}
              >
                {c === "all" ? "Tous" : c}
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
            <p className="text-muted-foreground text-lg">Aucun produit trouve.</p>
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
