"use client";

import * as React from "react";
import type { Language, UserProfile, UserRole } from "../lib/qamqor";
import { t } from "../lib/qamqor";

type ChatMessage = {
  role: "assistant" | "user";
  text: string;
};

const suggestions = {
  ru: ["Когда пить Амлодипин?", "Для чего это лекарство?", "Как измерить давление?"],
  kz: ["Амлодипин қашан ішу керек?", "Бұл дәрі не үшін?", "Қан қысымын қалай өлшеймін?"],
};

export default function AssistantPanel({
  language,
  userRole,
  elder,
  compact = false,
}: {
  language: Language;
  userRole: UserRole;
  elder?: UserProfile;
  compact?: boolean;
}) {
  const copy = t[language];
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    { role: "assistant", text: copy.firstGreeting },
  ]);
  const [input, setInput] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const greetingSpokenRef = React.useRef(false);

  React.useEffect(() => {
    if (greetingSpokenRef.current || typeof window === "undefined") {
      return;
    }
    greetingSpokenRef.current = true;
    const synth = window.speechSynthesis;
    if (!synth) {
      return;
    }
    const utterance = new SpeechSynthesisUtterance(copy.firstGreeting);
    utterance.lang = language === "ru" ? "ru-RU" : "kk-KZ";
    utterance.rate = 0.9;
    synth.cancel();
    synth.speak(utterance);
  }, [copy.firstGreeting, language]);

  const sendMessage = async (forced?: string) => {
    const message = (forced ?? input).trim();
    if (!message || isLoading) {
      return;
    }
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: message }]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          language,
          userRole,
          elderContext: elder
            ? {
                name: elder.name,
                age: elder.age,
                notes: elder.notes,
                medications: elder.medications,
              }
            : undefined,
        }),
      });
      const data = (await response.json()) as { answer?: string };
      setMessages((prev) => [...prev, { role: "assistant", text: data.answer || fallback(language) }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: fallback(language) }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="flex min-h-[420px] flex-col rounded-[24px] border border-[#e1e3e4] bg-white shadow-[0_8px_32px_rgba(0,52,102,0.08)]">
      <header className="flex min-h-[72px] items-center gap-3 border-b border-[#e1e3e4] px-5">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-[#7ed4dd] bg-[#9af0fa] text-[#002023]">
          <span className="material-symbols-outlined !text-[32px]">smart_toy</span>
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-[28px] font-bold leading-tight text-[#003466]">{copy.assistant}</h2>
          <p className="text-[16px] font-semibold leading-snug text-[#737781]">{copy.safety}</p>
        </div>
      </header>

      <div className={`flex flex-1 flex-col gap-4 overflow-y-auto bg-[#f8f9fa] p-5 ${compact ? "max-h-[430px]" : "max-h-[520px]"}`}>
        {messages.map((message, index) => (
          <MessageBubble key={`${message.role}-${index}`} message={message} />
        ))}
        {messages.length === 1 && (
          <div className="ml-[4.5rem] flex max-w-[78%] flex-col gap-3">
            <p className="text-[18px] text-[#737781]">{language === "ru" ? "Частые вопросы:" : "Жиі сұрақтар:"}</p>
            {suggestions[language].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => void sendMessage(item)}
                className="qamqor-focus min-h-[56px] rounded-2xl border-2 border-[#d5e3ff] bg-white px-4 py-3 text-left text-[18px] font-semibold text-[#003466] shadow-sm hover:bg-[#d5e3ff]"
              >
                {item}
              </button>
            ))}
          </div>
        )}
        {isLoading && <MessageBubble message={{ role: "assistant", text: language === "ru" ? "Думаю..." : "Ойланып жатырмын..." }} />}
      </div>

      <footer className="flex items-center gap-3 border-t border-[#e1e3e4] bg-white p-4">
        <div className="flex min-h-[64px] flex-1 items-center rounded-3xl border-2 border-transparent bg-[#edeeef] px-5 shadow-inner focus-within:border-[#003466]">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void sendMessage();
              }
            }}
            placeholder={language === "ru" ? "Введите ваш вопрос..." : "Сұрағыңызды жазыңыз..."}
            className="w-full border-none bg-transparent p-0 text-[20px] leading-[1.5] text-[#191c1d] outline-none placeholder:text-[#737781] focus:ring-0"
          />
        </div>
        <button
          type="button"
          aria-label={copy.send}
          onClick={() => void sendMessage()}
          className="qamqor-focus grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#003466] text-white shadow-lg active:scale-90 md:h-[72px] md:w-[72px]"
        >
          <span className="material-symbols-outlined !text-[34px]">send</span>
        </button>
      </footer>
    </section>
  );
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="ml-auto max-w-[85%] rounded-3xl rounded-br-none bg-[#003466] px-5 py-4 text-[20px] leading-[1.5] text-white shadow-sm">
        {message.text}
      </div>
    );
  }

  return (
    <div className="flex max-w-[90%] items-end gap-3 md:max-w-[82%]">
      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-[#7ed4dd] bg-[#9af0fa] text-[#002023] shadow-sm">
        <span className="material-symbols-outlined !text-[32px]">smart_toy</span>
      </div>
      <div className="rounded-3xl rounded-bl-none border border-[#e1e3e4] bg-[#edeeef] px-5 py-4 text-[20px] leading-[1.5] text-[#191c1d] shadow-sm">
        {message.text}
      </div>
    </div>
  );
}

function fallback(language: Language) {
  return language === "ru"
    ? "Я могу дать общую справку, но не заменяю врача. При сильной боли, одышке, потере сознания или резком ухудшении вызывайте скорую помощь."
    : "Мен жалпы анықтама бере аламын, бірақ дәрігерді алмастырмаймын. Қатты ауырсыну, ентігу, ес жоғалту немесе жағдай күрт нашарласа, жедел жәрдем шақырыңыз.";
}
