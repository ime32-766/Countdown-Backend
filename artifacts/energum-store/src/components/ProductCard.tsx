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

export default function ProductCard({ product }: Props) {
  const { addItem } = useCart();
  const { toast } = useToast();
  const isSommeil = product.category === "SOMMEIL";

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
      description: `${product.name} — 299 DH`,
    });
  };

  return (
    <Link href={`/products/${product.id}`} data-testid={`card-product-${product.id}`}>
      <div
        className={`card-3d ${isSommeil ? "" : "card-3d-orange"} group relative bg-card border border-border rounded-2xl overflow-hidden cursor-pointer ${
          isSommeil ? "hover:border-blue-500/50" : "hover:border-orange-500/50"
        }`}
      >
        {/* Category badge */}
        <div className="absolute top-3 left-3 z-10">
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm ${
              isSommeil ? "bg-blue-600/90 text-white" : "bg-orange-500/90 text-white"
            }`}
          >
            {product.category}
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
        <div
          className={`relative h-52 flex items-center justify-center overflow-hidden ${
            isSommeil
              ? "bg-gradient-to-br from-blue-950 to-blue-800"
              : "bg-gradient-to-br from-orange-950 to-orange-800"
          }`}
        >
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
                className={`font-black text-2xl ${isSommeil ? "text-blue-400" : "text-orange-400"}`}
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
              className={`btn-3d ${isSommeil ? "bg-blue-600 hover:bg-blue-500 btn-3d" : "btn-3d-orange bg-orange-500 hover:bg-orange-400"} text-white font-bold shadow-none`}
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
