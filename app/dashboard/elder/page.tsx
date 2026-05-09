"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import AssistantPanel from "@/app/components/AssistantPanel";
import {
  type AppState,
  type Language,
  type UserProfile,
  defaultLocation,
  findLinkedGuardian,
  readState,
  t,
  writeState,
} from "@/app/lib/qamqor";

export default function ElderDashboardPage() {
  const router = useRouter();
  const [state, setState] = React.useState<AppState | null>(null);
  const [notice, setNotice] = React.useState("");

  React.useEffect(() => {
    const next = readState();
    const user = next.users.find((item) => item.id === next.sessionUserId);
    if (!user || user.role !== "elder") {
      router.replace("/");
      return;
    }
    setState(next);
  }, [router]);

  if (!state) {
    return <Loading />;
  }

  const elder = state.users.find((item) => item.id === state.sessionUserId && item.role === "elder");
  if (!elder) {
    return <Loading />;
  }

  const copy = t[state.language];
  const guardian = findLinkedGuardian(state, elder);
  const pending = elder.medications.filter((item) => !item.taken);

  const persist = (next: AppState) => {
    setState(next);
    writeState(next);
  };

  const setLanguage = (language: Language) => persist({ ...state, language });

  const logout = () => {
    writeState({ ...state, sessionUserId: undefined });
    router.push("/");
  };

  const updateElder = (updater: UserProfile | ((current: UserProfile) => UserProfile)) => {
    const updated = typeof updater === "function" ? updater(elder) : updater;
    persist({
      ...state,
      users: state.users.map((user) => (user.id === elder.id ? updated : user)),
    });
  };

  const markTaken = (id: string) => {
    updateElder((current) => ({
      ...current,
      medications: current.medications.map((medication) =>
        medication.id === id
          ? {
              ...medication,
              taken: true,
              lastTaken: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
            }
          : medication
      ),
    }));
  };

  const refreshLocation = () => {
    const save = (lat: number, lng: number, accuracy?: number) => {
      updateElder({
        ...elder,
        location: { lat, lng, accuracy, updatedAt: new Date().toISOString() },
      });
      setNotice(state.language === "ru" ? "Локация обновлена" : "Локация жаңартылды");
    };

    if (!navigator.geolocation) {
      save(defaultLocation.lat, defaultLocation.lng, defaultLocation.accuracy);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => save(position.coords.latitude, position.coords.longitude, position.coords.accuracy),
      () => {
        save(defaultLocation.lat, defaultLocation.lng, defaultLocation.accuracy);
        setNotice(copy.locationDenied);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const callGuardian = () => {
    setNotice(
      state.language === "ru"
        ? `Тестовый сигнал отправлен: ${guardian?.name ?? elder.linkedPhone}`
        : `Тест хабарлама жіберілді: ${guardian?.name ?? elder.linkedPhone}`
    );
  };

  return (
    <main className="min-h-screen bg-[#f8f9fa] text-[#191c1d]">
      <TopBar
        language={state.language}
        title="Qamqor"
        onLanguage={setLanguage}
        onLogout={logout}
      />

      <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-8 px-5 py-6 pb-28 md:px-20 md:pb-10">
        <button
          type="button"
          onClick={callGuardian}
          className="qamqor-focus flex min-h-[72px] w-full items-center justify-center gap-3 rounded-xl border-2 border-transparent bg-[#ba1a1a] text-white shadow-[0_8px_16px_rgba(186,26,26,0.2)] active:scale-95"
        >
          <span className="material-symbols-outlined !text-[36px]">emergency</span>
          <span className="text-[28px] font-bold uppercase tracking-wide">SOS / {state.language === "ru" ? "Помощь" : "Көмек"}</span>
        </button>

        {notice && (
          <div className="rounded-xl border border-[#c3c6d1] bg-white p-4 text-[20px] font-semibold text-[#003466] shadow-sm">
            {notice}
          </div>
        )}

        <section className="relative overflow-hidden rounded-[24px] bg-[#97edf7] p-8 text-center text-[#006d76] shadow-[0_8px_24px_rgba(0,109,118,0.1)]">
          <div className="pointer-events-none absolute -right-16 -top-16 h-32 w-32 rounded-full bg-white/30" />
          <div className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full bg-white shadow-inner">
            <span className="material-symbols-outlined !text-[48px] text-[#006971]">smart_toy</span>
          </div>
          <p className="mx-auto max-w-2xl text-[28px] font-bold leading-[1.3]">
            {copy.firstGreeting}?
          </p>
          <button
            type="button"
            onClick={() => document.getElementById("assistant")?.scrollIntoView({ behavior: "smooth" })}
            className="qamqor-focus mt-6 flex min-h-[64px] w-full items-center justify-center gap-2 rounded-xl bg-[#003466] text-[18px] font-semibold text-white shadow-md active:scale-95"
          >
            <span className="material-symbols-outlined">mic</span>
            {state.language === "ru" ? "Спросить ассистента" : "Ассистенттен сұрау"}
          </button>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="flex items-center gap-2 text-[28px] font-bold text-[#1a4b84]">
            <span className="material-symbols-outlined">pill</span>
            {state.language === "ru" ? "Ваши лекарства" : "Сіздің дәрілеріңіз"}
          </h2>
          {elder.medications.map((medication) => (
            <article
              key={medication.id}
              className={`flex min-h-[88px] items-center justify-between gap-4 rounded-xl border-l-8 p-5 shadow-sm ${
                medication.taken
                  ? "border-[#006971] bg-[#f3f4f5] opacity-80"
                  : "border-[#ffdad6] bg-white"
              }`}
            >
              <div>
                <p className={`text-[28px] font-bold leading-tight ${medication.taken ? "line-through" : ""}`}>
                  {medication.schedule}
                </p>
                <p className={`text-[20px] leading-[1.5] text-[#424750] ${medication.taken ? "line-through" : ""}`}>
                  {medication.name} ({medication.dosage})
                </p>
              </div>
              <button
                type="button"
                disabled={medication.taken}
                onClick={() => markTaken(medication.id)}
                aria-label={copy.markTaken}
                className={`qamqor-focus grid h-14 w-14 shrink-0 place-items-center rounded-full ${
                  medication.taken
                    ? "bg-[#006971] text-white"
                    : "border-4 border-[#e1e3e4] text-[#737781] hover:bg-[#edeeef]"
                }`}
              >
                <span className="material-symbols-outlined !text-[32px]">{medication.taken ? "check_circle" : "check"}</span>
              </button>
            </article>
          ))}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <ActionButton icon="my_location" label={copy.refreshLocation} detail={elder.location ? `${elder.location.lat.toFixed(4)}, ${elder.location.lng.toFixed(4)}` : "-"} onClick={refreshLocation} />
          <ActionButton icon="call" label={state.language === "ru" ? "Опекун" : "Қамқоршы"} detail={guardian?.phone ?? elder.linkedPhone} onClick={callGuardian} />
        </section>

        <section id="assistant">
          <AssistantPanel language={state.language} userRole="elder" elder={elder} />
        </section>
      </div>

      <BottomNav active="home" labels={state.language === "ru" ? ["Home", "Assistant", "Reports", "Map"] : ["Басты", "Ассистент", "Есеп", "Карта"]} />
    </main>
  );
}

function TopBar({
  title,
  language,
  onLanguage,
  onLogout,
}: {
  title: string;
  language: Language;
  onLanguage: (language: Language) => void;
  onLogout: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 flex w-full items-center justify-between bg-[#e1e3e4] px-5 py-4 shadow-sm md:px-20">
      <h1 className="text-[30px] font-bold tracking-tight text-[#003466]">{title}</h1>
      <div className="flex items-center gap-2">
        {(["ru", "kz"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onLanguage(item)}
            className={`qamqor-focus rounded-full px-3 py-2 text-[16px] font-bold uppercase ${
              language === item ? "bg-[#003466] text-white" : "bg-white text-[#424750]"
            }`}
          >
            {item}
          </button>
        ))}
        <button type="button" onClick={onLogout} className="qamqor-focus grid h-12 w-12 place-items-center rounded-full text-[#003466] hover:bg-[#e7e8e9]">
          <span className="material-symbols-outlined !text-[32px]">account_circle</span>
        </button>
      </div>
    </header>
  );
}

function ActionButton({ icon, label, detail, onClick }: { icon: string; label: string; detail: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="qamqor-card qamqor-focus flex min-h-[120px] items-center gap-4 rounded-xl p-5 text-left active:scale-[0.98]"
    >
      <span className="material-symbols-outlined grid h-16 w-16 place-items-center rounded-full bg-[#d5e3ff] !text-[34px] text-[#003466]">{icon}</span>
      <span>
        <span className="block text-[22px] font-bold text-[#191c1d]">{label}</span>
        <span className="mt-1 block text-[18px] text-[#424750]">{detail}</span>
      </span>
    </button>
  );
}

function BottomNav({ labels }: { active: string; labels: string[] }) {
  const icons = ["home", "smart_toy", "description", "location_on"];
  return (
    <nav className="fixed bottom-0 left-0 z-50 flex h-24 w-full items-center justify-around rounded-t-xl bg-white px-6 shadow-[0_-4px_12px_rgba(0,52,102,0.08)] md:hidden">
      {labels.map((label, index) => {
        const isActive = index === 0;
        return (
          <a
            key={label}
            href={index === 1 ? "#assistant" : "#"}
            className={`flex min-w-[78px] flex-col items-center justify-center rounded-xl px-3 py-2 ${
              isActive ? "bg-[#97edf7] text-[#006d76]" : "text-[#424750]"
            }`}
          >
            <span className="material-symbols-outlined !text-[30px]">{icons[index]}</span>
            <span className="text-[14px] font-semibold">{label}</span>
          </a>
        );
      })}
    </nav>
  );
}

function Loading() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f8f9fa]">
      <p className="text-[22px] font-bold text-[#003466]">Qamqor...</p>
    </main>
  );
}
