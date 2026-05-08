import { useState } from "react";
import { X, User, Lock, Mail, Eye, EyeOff, Zap, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  open: boolean;
  onClose: () => void;
  onLogin: (name: string) => void;
};

export default function LoginModal({ open, onClose, onLogin }: Props) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const displayName = mode === "register" ? name : email.split("@")[0];
      onLogin(displayName);
      onClose();
    }, 900);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" data-testid="login-modal">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md mx-4 z-10">
        {/* Glow ring */}
        <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-blue-600/30 via-transparent to-orange-500/30 blur-xl" />

        <div className="relative bg-card border border-border/80 rounded-3xl overflow-hidden shadow-2xl">
          {/* Header gradient strip */}
          <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-orange-500" />

          {/* Header */}
          <div className="px-8 pt-7 pb-4 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <img src="/logo.jpeg" alt="ENERGUM" className="w-8 h-8 rounded-full object-cover" />
                <span className="font-black text-lg">
                  <span className="text-primary">ENER</span>
                  <span className="text-accent">GUM</span>
                </span>
              </div>
              <h2 className="text-2xl font-black mt-2">
                {mode === "login" ? "Bon retour !" : "Rejoignez-nous"}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                {mode === "login"
                  ? "Connectez-vous à votre compte ENERGUM"
                  : "Créez votre compte pour profiter de nos offres"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl hover:bg-secondary transition-colors mt-1"
              data-testid="button-close-login"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="px-8 mb-5">
            <div className="flex bg-secondary rounded-xl p-1">
              {(["login", "register"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setMode(tab)}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${
                    mode === tab
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-testid={`tab-${tab}`}
                >
                  {tab === "login" ? "Connexion" : "Inscription"}
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-8 pb-8 space-y-4">
            {mode === "register" && (
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Votre prénom"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10 bg-secondary/50 border-border h-11"
                  required={mode === "register"}
                  data-testid="input-name"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Votre email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 bg-secondary/50 border-border h-11"
                required
                data-testid="input-email"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 bg-secondary/50 border-border h-11"
                required
                data-testid="input-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {mode === "login" && (
              <div className="text-right">
                <button type="button" className="text-xs text-primary hover:underline">
                  Mot de passe oublié ?
                </button>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12 text-base font-bold btn-3d relative overflow-hidden group"
              disabled={loading}
              data-testid="button-submit-login"
            >
              <span className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-500 transition-opacity" />
              <span className="relative flex items-center justify-center gap-2">
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    {mode === "login" ? "Se connecter" : "Créer mon compte"}
                  </>
                )}
              </span>
            </Button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-2">
              <div className="flex-1 h-px bg-border" />
              <span className="text-xs text-muted-foreground">ou</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Benefits reminder */}
            <div className="bg-primary/5 border border-primary/15 rounded-xl p-4">
              <p className="text-xs font-semibold text-primary mb-2 flex items-center gap-1">
                <Zap className="w-3 h-3 fill-primary" />
                Avantages du compte ENERGUM
              </p>
              <ul className="space-y-1 text-xs text-muted-foreground">
                <li>✓ Suivi de vos commandes en temps réel</li>
                <li>✓ Offres exclusives et codes promo réservés</li>
                <li>✓ Historique de vos achats</li>
              </ul>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
