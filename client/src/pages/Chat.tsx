import { useState, useRef, useEffect, useCallback } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

import { useLocation } from "wouter";
import { Streamdown } from "streamdown";
import {
  Leaf,
  Send,
  Trash2,
  LogOut,
  ChevronDown,
  BookOpen,
  Home,
  Loader2,
  User,
  Bot,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type ChatSource = {
  num: number;
  title: string;
  source: string;
  section: string;
  similarity: number;
};

type Message = {
  id?: number;
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
  createdAt?: Date;
  pending?: boolean;
};

const SUGGESTED_QUESTIONS = [
  "Какие удобрения лучше использовать для пшеницы?",
  "Как бороться с мучнистой росой на огурцах?",
  "Оптимальные сроки посева кукурузы в средней полосе",
  "Признаки дефицита азота у растений",
];

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1 px-4 py-3">
      <div className="w-2 h-2 rounded-full bg-primary typing-dot" />
      <div className="w-2 h-2 rounded-full bg-primary typing-dot" />
      <div className="w-2 h-2 rounded-full bg-primary typing-dot" />
    </div>
  );
}

function SourcesPanel({
  sources,
  onClose,
}: {
  sources: ChatSource[];
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-white border-l border-gray-100 shadow-xl z-50 flex flex-col">
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          <h3 className="font-semibold text-foreground">Источники</h3>
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">
            {sources.length}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {sources.map((src) => (
          <div
            key={src.num}
            className="rounded-xl border border-gray-100 bg-gray-50/50 p-4 hover:border-primary/20 transition-colors"
          >
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                {src.num}
              </span>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-foreground leading-snug mb-2">
                  {src.title}
                </p>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="font-medium">Файл:</span>
                    <span className="truncate font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">
                      {src.source}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="font-medium">Раздел:</span>
                    <span>{src.section}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-medium text-muted-foreground">Схожесть:</span>
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 h-1.5 bg-gray-200 rounded-full w-16">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${src.similarity * 100}%` }}
                        />
                      </div>
                      <span className="text-primary font-semibold">
                        {(src.similarity * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  onShowSources,
}: {
  message: Message;
  onShowSources?: (sources: ChatSource[]) => void;
}) {
  const isUser = message.role === "user";

  return (
    <div
      className={`message-enter flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} items-start`}
    >
      {/* Avatar */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
          isUser ? "bg-primary text-white" : "bg-gray-100 text-foreground border border-gray-200"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>

      {/* Bubble */}
      <div className={`flex flex-col gap-2 max-w-[80%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? "bg-primary text-white rounded-tr-sm"
              : "bg-white border border-gray-100 shadow-sm rounded-tl-sm text-foreground"
          }`}
        >
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          ) : (
            <div className="text-sm leading-relaxed prose prose-sm max-w-none prose-p:my-1 prose-headings:my-2">
              <Streamdown>{message.content}</Streamdown>
            </div>
          )}
        </div>

        {/* Sources button */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <button
            onClick={() => onShowSources?.(message.sources!)}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors px-1"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{message.sources.length} источника</span>
            <ChevronDown className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}

export default function Chat() {
  const { user, isAuthenticated, loading: authLoading, logout } = useAuth();
  const [, navigate] = useLocation();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAsking, setIsAsking] = useState(false);
  const [activeSources, setActiveSources] = useState<ChatSource[] | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/");
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Load chat history
  const { data: history, isLoading: historyLoading } = trpc.chat.history.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (history) {
      setMessages(
        history.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          sources: m.sources as ChatSource[],
          createdAt: m.createdAt,
        }))
      );
    }
  }, [history]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAsking]);

  const askMutation = trpc.chat.ask.useMutation();
  const clearMutation = trpc.chat.clear.useMutation();
  const utils = trpc.useUtils();

  const handleSend = useCallback(async () => {
    const question = input.trim();
    if (!question || isAsking) return;

    setInput("");
    setIsAsking(true);

    // Optimistic user message
    const userMsg: Message = { role: "user", content: question, pending: true };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const result = await askMutation.mutateAsync({ question });

      // Replace pending with confirmed + add assistant
      setMessages((prev) => {
        const withoutPending = prev.filter((m) => !m.pending);
        return [
          ...withoutPending,
          { role: "user", content: question },
          { role: "assistant", content: result.answer, sources: result.sources },
        ];
      });

      await utils.chat.history.invalidate();
    } catch (err) {
      setMessages((prev) => prev.filter((m) => !m.pending));
      toast.error("Ошибка при получении ответа. Попробуйте ещё раз.");
    } finally {
      setIsAsking(false);
      textareaRef.current?.focus();
    }
  }, [input, isAsking, askMutation, utils]);

  const handleClear = async () => {
    try {
      await clearMutation.mutateAsync();
      setMessages([]);
      await utils.chat.history.invalidate();
      toast.success("История чата очищена");
    } catch {
      toast.error("Не удалось очистить историю");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + "px";
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const isEmpty = messages.length === 0 && !historyLoading;

  return (
    <div className="h-screen flex flex-col bg-gray-50/30 relative">
      {/* Sources panel overlay */}
      {activeSources && (
        <>
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setActiveSources(null)}
          />
          <SourcesPanel sources={activeSources} onClose={() => setActiveSources(null)} />
        </>
      )}

      {/* ── Header ── */}
      <header className="flex-shrink-0 bg-white border-b border-gray-100 shadow-sm z-30">
        <div className="flex items-center justify-between px-4 sm:px-6 h-14">
          {/* Logo */}
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => navigate("/")}
          >
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <Leaf className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-bold text-sm text-foreground hidden sm:block">
              АгроАссистент
            </span>
          </div>

          {/* Center title */}
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-foreground">Агрономический ассистент</span>
            <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground bg-gray-100 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              онлайн
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {messages.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                disabled={clearMutation.isPending}
                className="gap-1.5 text-muted-foreground hover:text-destructive text-xs hidden sm:flex"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Очистить
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/")}
              className="gap-1.5 text-muted-foreground hover:text-foreground text-xs"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:block">На главную</span>
            </Button>
            <div className="flex items-center gap-2 pl-2 border-l border-gray-100">
              <span className="text-xs text-muted-foreground hidden sm:block truncate max-w-24">
                {user?.name}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-muted-foreground hover:text-foreground p-1.5"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Messages area ── */}
      <div className="flex-1 overflow-y-auto">
        {historyLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        ) : isEmpty ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center h-full px-4 py-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
              <Leaf className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground mb-2">
              Добро пожаловать, {user?.name?.split(" ")[0] ?? "фермер"}!
            </h2>
            <p className="text-muted-foreground text-sm max-w-sm mb-8">
              Задайте вопрос об агрономии — система найдёт ответ в научной базе знаний
              и укажет источники.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-lg">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  onClick={() => {
                    setInput(q);
                    textareaRef.current?.focus();
                  }}
                  className="text-left text-sm px-4 py-3 rounded-xl border border-gray-200 bg-white hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-all text-foreground leading-snug"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
            {messages.map((msg, i) => (
              <MessageBubble
                key={msg.id ?? `pending-${i}`}
                message={msg}
                onShowSources={setActiveSources}
              />
            ))}
            {isAsking && (
              <div className="flex gap-3 items-start">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-foreground" />
                </div>
                <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-sm">
                  <TypingIndicator />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* ── Input area ── */}
      <div className="flex-shrink-0 bg-white border-t border-gray-100 px-4 sm:px-6 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-3 items-end bg-gray-50 border border-gray-200 rounded-2xl px-4 py-3 focus-within:border-primary/50 focus-within:bg-white transition-all shadow-sm">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Задайте вопрос об агрономии..."
              rows={1}
              disabled={isAsking}
              className="flex-1 resize-none bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none leading-relaxed min-h-[24px] max-h-40 disabled:opacity-50"
              style={{ height: "24px" }}
            />
            <Button
              onClick={handleSend}
              disabled={!input.trim() || isAsking}
              size="sm"
              className="flex-shrink-0 w-9 h-9 p-0 rounded-xl bg-primary hover:bg-primary/90 text-white disabled:opacity-40 transition-all"
            >
              {isAsking ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center mt-2">
            Enter — отправить · Shift+Enter — новая строка
          </p>
        </div>
      </div>
    </div>
  );
}
