import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { authApi } from "@/api/auth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({
        title: "Missing Information",
        description: "Please enter your email and password",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await authApi.login(email, password);
      toast({
        title: "Welcome back!",
        description: "Successfully signed in to FIXITO Admin",
      });
      navigate("/dashboard");
    } catch (error: any) {
      toast({
        title: "Sign in Failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* ── Subtle Ambient Background Accents ── */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />

      {/* ── Centered Clean Login Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-sm admin-card p-8 border border-border shadow-md bg-card relative z-10 space-y-6"
      >
        {/* ── Brand Logo & Header ── */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-secondary/40 border border-border p-2 mx-auto flex items-center justify-center shadow-xs">
            <img
              src="/logo.png"
              alt="FIXITO Logo"
              className="w-full h-full object-contain"
              onError={(e) => {
                // Fallback to icon.png if logo.png fails
                (e.target as HTMLImageElement).src = "/icon.png";
              }}
            />
          </div>

          <div>
          
            <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
              Admin Portal
            </p>
          </div>
        </div>

        {/* ── Login Form ── */}
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Email */}
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-9 bg-card border-border h-10 text-xs font-medium focus-visible:ring-primary/40"
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-9 pr-9 bg-card border-border h-10 text-xs font-medium focus-visible:ring-primary/40"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full btn-gradient h-10 text-xs font-semibold gap-1.5 shadow-sm mt-2"
          >
            {isLoading ? (
              <svg
                className="animate-spin text-white w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                  className="opacity-25"
                />
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="50"
                  strokeDashoffset="35"
                  className="opacity-100"
                />
              </svg>
            ) : (
              <>
                Sign In
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </Button>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
