import { Star } from "lucide-react";

type Props = { rating: number; max?: number; size?: "sm" | "md" };

export default function StarRating({ rating, max = 5, size = "md" }: Props) {
  const sz = size === "sm" ? "w-3 h-3" : "w-4 h-4";
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }).map((_, i) => (
        <Star
          key={i}
          className={`${sz} ${i < Math.round(rating) ? "star-filled fill-yellow-400" : "star-empty"}`}
        />
      ))}
    </div>
  );
}
