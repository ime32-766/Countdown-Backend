import { useState, useEffect } from "react";
import { useGetActivePromotion } from "@workspace/api-client-react";
import { X, Zap } from "lucide-react";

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

export default function PromoBanner() {
  const { data: promotion } = useGetActivePromotion();
  const [timeLeft, setTimeLeft] = useState<{ hours: number; minutes: number; seconds: number } | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!promotion) return;
    const update = () => setTimeLeft(getTimeLeft(promotion.endsAt));
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [promotion]);

  if (!promotion || dismissed || !timeLeft) return null;

  return (
    <div
      className="relative bg-gradient-to-r from-blue-900 via-blue-700 to-blue-900 text-white py-2 px-4 text-center text-sm font-medium"
      data-testid="promo-banner"
    >
      <div className="flex items-center justify-center gap-3 flex-wrap">
        <Zap className="w-4 h-4 text-yellow-400 fill-yellow-400 flex-shrink-0" />
        <span className="font-semibold">{promotion.bannerText}</span>
        <span className="text-blue-200">—</span>
        <span className="text-blue-100">L'offre se termine dans</span>
        <span className="font-mono font-bold text-yellow-300 tracking-widest">
          {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:{pad(timeLeft.seconds)}
        </span>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-200 hover:text-white transition-colors"
        data-testid="button-dismiss-promo"
        aria-label="Fermer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
