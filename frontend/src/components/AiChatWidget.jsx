"use client";
import { useState } from "react";
import Link from "next/link";
import { MessageCircle, X, Send, Loader2, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

export default function AiChatWidget() {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "ai",
      text: "Hi! I'm EcoCollect AI Assistant. Ask me about waste categories, recycling tips, or how to request a pickup!",
    },
  ]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    if (!session?.user) {
      setMessages((prev) => [
        ...prev,
        { role: "user", text: input.trim() },
        { role: "ai", text: "Please log in first to use the EcoCollect AI Assistant." },
      ]);
      setInput("");
      return;
    }

    const userText = input.trim();
    setMessages((prev) => [...prev, { role: "user", text: userText }]);
    setInput("");
    setLoading(true);

    try {
      const data = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: userText }),
      });
      setMessages((prev) => [...prev, { role: "ai", text: data.reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Sorry, I couldn't connect to the AI service right now. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-white shadow-lg hover:bg-emerald-700 transition"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="text-sm font-medium hidden sm:inline">Eco AI Help</span>
        </button>
      ) : (
        <div className="w-80 sm:w-96 rounded-2xl border bg-white shadow-2xl flex flex-col overflow-hidden h-[450px]">
          <div className="flex items-center justify-between bg-emerald-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              <span className="font-semibold text-sm">EcoCollect AI Assistant</span>
            </div>
            <button onClick={() => setOpen(false)} className="hover:bg-emerald-700 rounded p-1">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto bg-emerald-600 text-white"
                    : "bg-white border text-gray-800"
                }`}
              >
                {m.text}
              </div>
            ))}
            {!session?.user && (
              <div className="text-center pt-2">
                <Link
                  href="/login"
                  className="inline-block rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  Login to Chat
                </Link>
              </div>
            )}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-600" /> Thinking...
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="border-t p-2 flex gap-2 bg-white">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={session?.user ? "Ask about recycling..." : "Please login first..."}
              className="flex-1 rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-emerald-600 px-3 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}