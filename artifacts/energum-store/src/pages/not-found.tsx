import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 text-center px-4">
      <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
        <Zap className="w-10 h-10 text-primary" />
      </div>
      <div>
        <h1 className="text-6xl font-black text-primary mb-2">404</h1>
        <p className="text-xl font-bold mb-2">Page introuvable</p>
        <p className="text-muted-foreground">Cette page n'existe pas ou a ete deplacee.</p>
      </div>
      <Link href="/">
        <Button className="font-bold" data-testid="button-go-home-404">Retour a l'accueil</Button>
      </Link>
    </div>
  );
}
