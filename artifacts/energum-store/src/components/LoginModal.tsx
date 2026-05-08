import { useState } from "react";
import { X, User, Lock, Mail, Eye, EyeOff, Zap, LogIn, Calendar, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth, type RegisterData } from "@/context/auth";

type Props = { open: boolean; onClose: () => void };

function getAge(dob: string): number {
  if (!dob) return 0;
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

const MAX_DOB = (() => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 13);
  return d.toISOString().split("T")[0];
})();

export default function LoginModal({ open, onClose }: Props) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [regForm, setRegForm] = useState<RegisterData & { confirmPassword: string }>({
    name: "", email: "", password: "", confirmPassword: "", dateOfBirth: "",
  });

  if (!open) return null;

  const age = getAge(regForm.dateOfBirth);
  const ageOk = regForm.dateOfBirth ? age >= 13 : true;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(loginForm.email, loginForm.password);
      setSuccess("Connexion réussie !");
      setTimeout(onClose, 700);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (regForm.password !== regForm.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (regForm.password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    const userAge = getAge(regForm.dateOfBirth);
    if (userAge < 13) {
      setError("Vous devez avoir au moins 13 ans pour créer un compte.");
      return;
    }
    setLoading(true);
    try {
      await register({
        name: regForm.name,
        email: regForm.email,
        password: regForm.password,
        dateOfBirth: regForm.dateOfBirth,
      });
      setSuccess("Compte créé avec succès !");
      setTimeout(onClose, 700);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'inscription");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center" data-testid="login-modal">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-md mx-4 z-10 max-h-[92vh] overflow-y-auto">
        <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-blue-600/30 via-transparent to-orange-500/30 blur-xl pointer-events-none" />
        <div className="relative bg-card border border-border/80 rounded-3xl overflow-hidden shadow-2xl">
          <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-400 to-orange-500" />

          {/* Header */}
          <div className="px-7 pt-6 pb-4 flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <img src="/logo.jpeg" alt="ENERGUM" className="w-8 h-8 rounded-full object-cover" />
                <span className="font-black text-lg">
                  <span className="text-primary">ENER</span>
                  <span className="text-accent">GUM</span>
                </span>
              </div>
              <h2 className="text-2xl font-black mt-2">
                {mode === "login" ? "Bon retour !" : "Créer un compte"}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">
                {mode === "login" ? "Connectez-vous à votre espace ENERGUM" : "Rejoignez la communauté ENERGUM"}
              </p>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-secondary transition-colors mt-1" data-testid="button-close-login">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="px-7 mb-5">
            <div className="flex bg-secondary rounded-xl p-1">
              {(["login", "register"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => { setMode(tab); setError(""); setSuccess(""); }}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-300 ${mode === tab ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
                  data-testid={`tab-${tab}`}
                >
                  {tab === "login" ? "Connexion" : "Inscription"}
                </button>
              ))}
            </div>
          </div>

          {/* Alerts */}
          {error && (
            <div className="mx-7 mb-4 flex items-start gap-2 bg-destructive/10 border border-destructive/30 text-destructive rounded-xl p-3 text-sm">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="mx-7 mb-4 flex items-center gap-2 bg-green-950/30 border border-green-800/30 text-green-400 rounded-xl p-3 text-sm">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* LOGIN FORM */}
          {mode === "login" && (
            <form onSubmit={handleLogin} className="px-7 pb-7 space-y-4">
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Votre email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="pl-10 bg-secondary/50 border-border h-11"
                  required
                  autoComplete="email"
                  data-testid="input-email"
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Mot de passe"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="pl-10 pr-10 bg-secondary/50 border-border h-11"
                  required
                  autoComplete="current-password"
                  data-testid="input-password"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <Button type="submit" className="w-full h-11 font-bold btn-3d" disabled={loading} data-testid="button-submit-login">
                {loading
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><LogIn className="w-4 h-4 mr-2" />Se connecter</>
                }
              </Button>
              <div className="bg-primary/5 border border-primary/15 rounded-xl p-4">
                <p className="text-xs font-semibold text-primary mb-2 flex items-center gap-1">
                  <Zap className="w-3 h-3 fill-primary" />Avantages du compte ENERGUM
                </p>
                <ul className="space-y-1 text-xs text-muted-foreground">
                  <li>✓ Suivi de vos commandes en temps réel</li>
                  <li>✓ Offres exclusives réservées aux membres</li>
                  <li>✓ Historique de vos achats</li>
                </ul>
              </div>
            </form>
          )}

          {/* REGISTER FORM */}
          {mode === "register" && (
            <form onSubmit={handleRegister} className="px-7 pb-7 space-y-4">
              {/* Name */}
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input placeholder="Votre prénom et nom" value={regForm.name}
                  onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                  className="pl-10 bg-secondary/50 border-border h-11" required minLength={2} data-testid="input-name" />
              </div>

              {/* Email */}
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type="email" placeholder="Votre email" value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                  className="pl-10 bg-secondary/50 border-border h-11" required autoComplete="email" data-testid="input-reg-email" />
              </div>

              {/* Date of birth */}
              <div className="space-y-1">
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="date"
                    value={regForm.dateOfBirth}
                    max={MAX_DOB}
                    onChange={(e) => setRegForm({ ...regForm, dateOfBirth: e.target.value })}
                    className="pl-10 bg-secondary/50 border-border h-11"
                    required
                    data-testid="input-dob"
                  />
                </div>
                {regForm.dateOfBirth && !ageOk && (
                  <p className="text-xs text-destructive flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    Vous devez avoir au moins 13 ans pour vous inscrire.
                  </p>
                )}
                {regForm.dateOfBirth && ageOk && age > 0 && age <= 120 && (
                  <p className="text-xs text-green-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Âge vérifié : {age} ans ✓
                  </p>
                )}
                <p className="text-xs text-muted-foreground pl-1">Âge minimum : 13 ans</p>
              </div>

              {/* Password */}
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type={showPassword ? "text" : "password"} placeholder="Mot de passe (min. 8 caractères)"
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                  className="pl-10 pr-10 bg-secondary/50 border-border h-11" required minLength={8}
                  autoComplete="new-password" data-testid="input-reg-password" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Confirm password */}
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input type={showPassword ? "text" : "password"} placeholder="Confirmer le mot de passe"
                  value={regForm.confirmPassword}
                  onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                  className={`pl-10 bg-secondary/50 border-border h-11 ${regForm.confirmPassword && regForm.password !== regForm.confirmPassword ? "border-destructive" : regForm.confirmPassword && regForm.password === regForm.confirmPassword ? "border-green-600" : ""}`}
                  required autoComplete="new-password" data-testid="input-confirm-password" />
              </div>
              {regForm.confirmPassword && regForm.password !== regForm.confirmPassword && (
                <p className="text-xs text-destructive -mt-2">Les mots de passe ne correspondent pas.</p>
              )}

              {/* Password strength */}
              {regForm.password.length > 0 && (
                <div className="space-y-1">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                        regForm.password.length >= i * 3
                          ? i <= 1 ? "bg-destructive" : i <= 2 ? "bg-orange-500" : i <= 3 ? "bg-yellow-400" : "bg-green-500"
                          : "bg-border"
                      }`} />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {regForm.password.length < 4 ? "Très faible" : regForm.password.length < 7 ? "Faible" : regForm.password.length < 10 ? "Moyen" : "Fort"}
                  </p>
                </div>
              )}

              <Button type="submit" className="w-full h-11 font-bold btn-3d"
                disabled={loading || !ageOk || (!!regForm.dateOfBirth && age < 13)}
                data-testid="button-submit-register"
              >
                {loading
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : <><User className="w-4 h-4 mr-2" />Créer mon compte</>
                }
              </Button>

              <p className="text-xs text-muted-foreground text-center leading-relaxed">
                En créant un compte, vous acceptez nos conditions d'utilisation. Vos données sont protégées et ne seront jamais partagées.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
