import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardFooter,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface SignInFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface FormErrors {
  email?: string;
  password?: string;
  rememberMe?: string;
  general?: string;
}

interface SignInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SignInModal({ open, onOpenChange }: SignInModalProps) {
  const [formData, setFormData] = useState<SignInFormData>({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState("");

  const utils = trpc.useUtils();
  const loginMutation = trpc.auth.login.useMutation();
  const registerMutation = trpc.auth.register.useMutation();

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (isSignUp && !name.trim()) {
      newErrors.general = "Name is required for registration";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (
    field: keyof SignInFormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      if (isSignUp) {
        // Register
        await registerMutation.mutateAsync({
          email: formData.email,
          password: formData.password,
          name: name || undefined,
        });
        
        // Auto-login after successful registration
        await loginMutation.mutateAsync({
          email: formData.email,
          password: formData.password,
        });
        
        // Invalidate and refetch auth.me to update useAuth hook
        console.log("[Auth] Invalidating auth.me cache after registration");
        await utils.auth.me.invalidate();
        const result = await utils.auth.me.fetch();
        console.log("[Auth] Fetched user after registration:", result);
        
        // Close modal on success
        onOpenChange(false);
        
        // Reset form
        setIsSignUp(false);
        setName("");
        setFormData({
          email: "",
          password: "",
          rememberMe: false,
        });
        
        toast.success("Registration successful!");
      } else {
        // Login
        await loginMutation.mutateAsync({
          email: formData.email,
          password: formData.password,
        });

        if (formData.rememberMe) {
          localStorage.setItem("rememberMe", "true");
          localStorage.setItem("userEmail", formData.email);
        }

        // Invalidate and refetch auth.me to update useAuth hook
        console.log("[Auth] Invalidating auth.me cache after login");
        await utils.auth.me.invalidate();
        const result = await utils.auth.me.fetch();
        console.log("[Auth] Fetched user after login:", result);

        // Close modal on success
        onOpenChange(false);

        // Reset form
        setFormData({
          email: "",
          password: "",
          rememberMe: false,
        });

        toast.success("Logged in successfully!");
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Operation failed. Please try again.";
      console.error("[Auth] Mutation error:", errorMessage);
      setErrors({
        general: errorMessage,
      });
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!isLoading) {
      onOpenChange(newOpen);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-full max-w-sm p-0 border-0 bg-transparent shadow-none">
        <DialogTitle className="sr-only">
          {isSignUp ? "Sign Up to АгроАссистент" : "Sign In to АгроАссистент"}
        </DialogTitle>
        <Card className="w-full border-0 shadow-lg">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center gap-2 mb-3">
              <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">🌾</span>
              </div>
            </div>
            <CardTitle className="text-2xl font-bold text-foreground">
              АгроАссистент
            </CardTitle>
            <CardDescription className="text-sm text-muted-foreground mt-1">
              {isSignUp ? "Создайте новый аккаунт" : "Войдите в свой аккаунт"}
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit} className="flex flex-col">
            <CardContent className="flex flex-col gap-4 pb-4">
              {errors.general && (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                  {errors.general}
                </div>
              )}

              {isSignUp && (
                <div className="flex flex-col gap-2">
                  <Label htmlFor="name" className="text-sm font-medium">
                    Имя
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Ваше имя"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isLoading}
                  />
                </div>
              )}

              <div className="flex flex-col gap-2">
                <Label htmlFor="email" className="text-sm font-medium">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    disabled={isLoading}
                    className="pl-10"
                  />
                </div>
                {errors.email && (
                  <p className="text-xs text-red-600">{errors.email}</p>
                )}
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="password" className="text-sm font-medium">
                  Пароль
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => handleInputChange("password", e.target.value)}
                    disabled={isLoading}
                    className="pl-10 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={isLoading}
                    className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5" />
                    ) : (
                      <Eye className="h-5 w-5" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-xs text-red-600">{errors.password}</p>
                )}
              </div>

              {!isSignUp && (
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="rememberMe"
                    checked={formData.rememberMe}
                    onCheckedChange={(checked) =>
                      handleInputChange("rememberMe", checked === true)
                    }
                    disabled={isLoading}
                  />
                  <Label
                    htmlFor="rememberMe"
                    className="text-sm font-normal cursor-pointer"
                  >
                    Запомнить меня
                  </Label>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex flex-col gap-3 pt-0">
              <Button
                type="submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white"
                disabled={isLoading}
              >
                {isLoading
                  ? isSignUp
                    ? "Регистрация..."
                    : "Вход..."
                  : isSignUp
                    ? "Зарегистрироваться"
                    : "Войти"}
              </Button>

              <div className="text-center text-xs text-muted-foreground">
                <p>
                  {isSignUp ? "Уже есть аккаунт? " : "Нет аккаунта? "}
                  <button
                    type="button"
                    className="text-green-600 hover:text-green-700 font-medium"
                    onClick={() => {
                      setIsSignUp(!isSignUp);
                      setErrors({});
                      setName("");
                    }}
                    disabled={isLoading}
                  >
                    {isSignUp ? "Войдите" : "Зарегистрируйтесь"}
                  </button>
                </p>
              </div>
            </CardFooter>
          </form>
        </Card>
      </DialogContent>
    </Dialog>
  );
}
