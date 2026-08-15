import { useEffect, useMemo, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/_core/hooks/useAuth";

import { useLocation } from "wouter";
import {
  Leaf,
  MoveRight,
  Sprout,
  BookOpen,
  Zap,
  Shield,
  ChevronDown,
  LogOut,
  MessageSquare,
  Menu,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignInModal } from "@/components/SignInModal";

const CYCLING_WORDS = ["умный", "точный", "надёжный", "современный", "аграрный", "русский", "первый"];

const FEATURES = [
  {
    icon: Sprout,
    title: "Агрономические знания",
    description:
      "База данных из тысяч научных статей и практических руководств по сельскому хозяйству, доступная мгновенно.",
  },
  {
    icon: BookOpen,
    title: "Источники с цитатами",
    description:
      "Каждый ответ сопровождается ссылками на конкретные источники с указанием раздела и степени релевантности.",
  },
  {
    icon: Zap,
    title: "Мгновенные ответы",
    description:
      "RAG-технология обеспечивает точный поиск по базе знаний и генерацию ответа за секунды.",
  },
  {
    icon: Shield,
    title: "Надёжность данных",
    description:
      "Ответы формируются исключительно на основе проверенных агрономических источников — без домыслов.",
  },
];

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();
  const [wordIndex, setWordIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSignInModal, setShowSignInModal] = useState(false);
  const featuresRef = useRef<HTMLDivElement>(null);

  const titles = useMemo(() => CYCLING_WORDS, []);

  useEffect(() => {
    const id = setInterval(() => {
      setWordIndex((prev) => (prev + 1) % titles.length);
    }, 2000);
    return () => clearInterval(id);
  }, [titles.length]);

  const scrollToFeatures = () => {
    featuresRef.current?.scrollIntoView({ behavior: "smooth" });
    setMobileMenuOpen(false);
  };

  const handleChatClick = () => {
    if (isAuthenticated) {
      navigate("/chat");
    } else {
      setShowSignInModal(true);
    }
  };

  const handleLogin = () => {
    setShowSignInModal(true);
  };

  const handleSignIn = async (email: string, password: string, rememberMe: boolean) => {
    // Simulate sign-in
    // In production, this would call your backend API
    console.log("Sign in:", { email, password, rememberMe });
    
    // Store user session
    localStorage.setItem("userEmail", email);
    if (rememberMe) {
      localStorage.setItem("rememberMe", "true");
    }
    
    // Navigate to chat
    navigate("/chat");
  };

  return (
    <div className="min-h-screen bg-white text-foreground">
      <SignInModal
        open={showSignInModal}
        onOpenChange={setShowSignInModal}
      />
      {/* ── Navigation Header ── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Leaf className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg text-foreground tracking-tight">
                АгроАссистент
              </span>
            </div>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6">
              <button
                onClick={scrollToFeatures}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Возможности
              </button>
              {isAuthenticated && (
                <button
                  onClick={() => navigate("/chat")}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Чат
                </button>
              )}
            </nav>

            {/* Auth buttons */}
            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated ? (
                <>
                  <span className="text-sm text-muted-foreground">{user?.name}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate("/chat")}
                    className="gap-2 border-primary text-primary hover:bg-primary hover:text-white"
                  >
                    <MessageSquare className="w-4 h-4" />
                    Открыть чат
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={logout}
                    className="gap-2 text-muted-foreground hover:text-foreground"
                  >
                    <LogOut className="w-4 h-4" />
                    Выйти
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  onClick={handleLogin}
                  className="gap-2 bg-green-600 hover:bg-green-700 text-white"
                >
                  Войти
                  <MoveRight className="w-4 h-4" />
                </Button>
              )}
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-md text-muted-foreground hover:text-foreground"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="md:hidden border-t border-gray-100 py-4 space-y-3"
              >
                <button
                  onClick={scrollToFeatures}
                  className="block w-full text-left text-sm font-medium text-muted-foreground hover:text-foreground py-2"
                >
                  Возможности
                </button>
                {isAuthenticated ? (
                  <>
                    <button
                      onClick={() => { navigate("/chat"); setMobileMenuOpen(false); }}
                      className="block w-full text-left text-sm font-medium text-primary py-2"
                    >
                      Открыть чат
                    </button>
                    <button
                      onClick={logout}
                      className="block w-full text-left text-sm font-medium text-muted-foreground py-2"
                    >
                      Выйти
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleLogin}
                    className="block w-full text-left text-sm font-medium text-primary py-2"
                  >
                    Войти
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* ── Hero Section ── */}
      <section className="pt-16 min-h-screen flex items-center justify-center relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-primary/8 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/3 rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl relative z-10">
          <div className="flex flex-col items-center justify-center gap-8 py-20 text-center">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
                <Sprout className="w-4 h-4" />
АгроАссистент — умный помощник для сельского хозяйства
              </span>
            </motion.div>

            {/* Headline with cycling word */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex flex-col gap-3"
            >
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-foreground leading-none">
                <span>АгроАссистент</span>
                <br />
                <span className="relative inline-flex justify-center w-full overflow-hidden h-[1.2em] items-center">
                  &nbsp;
                  {titles.map((word, i) => (
                    <motion.span
                      key={word}
                      className="absolute text-primary font-extrabold"
                      initial={{ opacity: 0, y: 80 }}
                      animate={
                        wordIndex === i
                          ? { opacity: 1, y: 0 }
                          : {
                              opacity: 0,
                              y: wordIndex > i ? -80 : 80,
                            }
                      }
                      transition={{ type: "spring", stiffness: 60, damping: 15 }}
                    >
                      {word}
                    </motion.span>
                  ))}
                </span>
              </h1>

              <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mt-4">
                Задайте вопрос о почве, удобрениях, болезнях растений или агротехнике —
                получите ответ с указанием источников из научной базы знаний.
              </p>
            </motion.div>

            {/* CTA buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button
                size="lg"
                onClick={handleChatClick}
                className="gap-3 bg-primary hover:bg-primary/90 text-white text-base px-8 py-6 rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all"
              >
                <MessageSquare className="w-5 h-5" />
                {isAuthenticated ? "Открыть чат" : "Начать бесплатно"}
                <MoveRight className="w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={scrollToFeatures}
                className="gap-3 text-base px-8 py-6 rounded-xl border-2 border-gray-200 hover:border-primary hover:text-primary transition-all"
              >
                Узнать больше
                <ChevronDown className="w-5 h-5" />
              </Button>
            </motion.div>

            {/* Stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="flex flex-wrap justify-center gap-8 mt-4 text-center"
            >
              {[
                { value: "1000+", label: "Научных статей" },
                { value: "< 3 сек", label: "Время ответа" },
                { value: "Русская", label: "Языковая модель" },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col gap-1">
                  <span className="text-2xl font-bold text-primary">{stat.value}</span>
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown className="w-6 h-6 text-muted-foreground/50" />
        </motion.div>
      </section>

      {/* ── Features Section ── */}
      <section ref={featuresRef} id="features" className="py-24 bg-gray-50/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              Возможности
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
              Всё что нужно фермеру
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Система объединяет векторный поиск по базе знаний и генерацию ответов с помощью языковой модели.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md hover:border-primary/20 transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ── */}
      <section className="py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="bg-primary rounded-3xl p-10 sm:p-16 text-center text-white relative overflow-hidden"
          >
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/2" />

            <div className="relative z-10">
              <Leaf className="w-12 h-12 mx-auto mb-6 opacity-90" />
              <h2 className="text-3xl sm:text-4xl font-bold mb-4">
                Готовы задать первый вопрос?
              </h2>
              <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                Войдите в систему и получите мгновенный доступ к агрономической базе знаний
                с указанием источников.
              </p>
              <Button
                size="lg"
                onClick={handleChatClick}
                className="bg-white text-primary hover:bg-white/90 text-base px-10 py-6 rounded-xl font-semibold shadow-lg"
              >
                {isAuthenticated ? "Открыть чат" : "Войти и начать"}
                <MoveRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-gray-100 py-8">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Leaf className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-medium text-foreground">АгроАссистент</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © 2026 · АгроАссистент — умный помощник для сельского хозяйства
          </p>
        </div>
      </footer>
    </div>
  );
}
