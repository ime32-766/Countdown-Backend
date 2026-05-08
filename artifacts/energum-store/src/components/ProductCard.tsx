import { Link } from "wouter";
import { ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/cart";
import { useToast } from "@/hooks/use-toast";

type Product = {
  id: number;
  name: string;
  slug: string;
  shortDescription: string;
  price: number;
  originalPrice?: number | null;
  category: string;
  imageUrl: string;
  averageRating?: number | null;
  reviewCount: number;
  isFeatured: boolean;
};

type Props = { product: Product };

function getCategoryStyle(category: string) {
  switch (category) {
    case "SOMMEIL":
      return {
        badge: "bg-blue-600/90 text-white",
        border: "hover:border-blue-500/50",
        gradient: "bg-gradient-to-br from-blue-950 to-blue-800",
        price: "text-blue-400",
        button: "bg-blue-600 hover:bg-blue-500 btn-3d",
        card3d: "card-3d",
        label: "SOMMEIL",
      };
    case "FOCUS":
      return {
        badge: "bg-orange-500/90 text-white",
        border: "hover:border-orange-500/50",
        gradient: "bg-gradient-to-br from-orange-950 to-orange-800",
        price: "text-orange-400",
        button: "btn-3d-orange bg-orange-500 hover:bg-orange-400",
        card3d: "card-3d-orange",
        label: "FOCUS",
      };
    case "PACK":
    default:
      return {
        badge: "bg-purple-600/90 text-white",
        border: "hover:border-purple-500/50",
        gradient: "bg-gradient-to-br from-purple-950 to-purple-800",
        price: "text-purple-400",
        button: "bg-purple-600 hover:bg-purple-500",
        card3d: "",
        label: "PACK DUO",
      };
  }
}

export default function ProductCard({ product }: Props) {
  const { addItem } = useCart();
  const { toast } = useToast();
  const style = getCategoryStyle(product.category);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.id,
      productName: product.name,
      price: product.price,
      quantity: 1,
      imageUrl: product.imageUrl,
      category: product.category,
    });
    toast({
      title: "Ajouté au panier ✓",
      description: `${product.name} — ${product.price} DH`,
    });
  };

  return (
    <Link href={`/products/${product.id}`} data-testid={`card-product-${product.id}`}>
      <div
        className={`${style.card3d} group relative bg-card border border-border rounded-2xl overflow-hidden cursor-pointer ${style.border}`}
      >
        {/* Category badge */}
        <div className="absolute top-3 left-3 z-10">
          <span className={`text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm ${style.badge}`}>
            {style.label}
          </span>
        </div>
        {product.isFeatured && (
          <div className="absolute top-3 right-3 z-10">
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-yellow-500/90 text-yellow-950">
              Populaire
            </span>
          </div>
        )}

        {/* Image */}
        <div className={`relative h-52 flex items-center justify-center overflow-hidden ${style.gradient}`}>
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-44 w-auto object-contain transition-transform duration-500 group-hover:scale-110"
            data-testid={`img-product-${product.id}`}
          />
          {/* Free shipping badge */}
          <div className="absolute bottom-2 right-2 bg-green-600/90 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            🚚 Livraison Gratuite
          </div>
          {/* Age badge */}
          <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            13+
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="font-black text-lg mb-1" data-testid={`text-product-name-${product.id}`}>
            {product.name}
          </h3>
          <p className="text-muted-foreground text-sm mb-3 line-clamp-2">
            {product.shortDescription}
          </p>

          {/* Rating */}
          {product.averageRating != null && (
            <div className="flex items-center gap-2 mb-3">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.round(product.averageRating!)
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-muted-foreground">({product.reviewCount})</span>
            </div>
          )}

          {/* Price + CTA */}
          <div className="flex items-center justify-between">
            <div>
              <span
                className={`font-black text-2xl ${style.price}`}
                data-testid={`text-price-${product.id}`}
              >
                {product.price} DH
              </span>
              {product.originalPrice && (
                <span className="text-sm text-muted-foreground line-through ml-2">
                  {product.originalPrice} DH
                </span>
              )}
            </div>
            <Button
              size="sm"
              onClick={handleAddToCart}
              className={`${style.button} text-white font-bold shadow-none`}
              data-testid={`button-add-cart-${product.id}`}
            >
              <ShoppingCart className="w-4 h-4 mr-1" />
              Ajouter
            </Button>
          </div>
        </div>
      </div>
    </Link>
  );
}
