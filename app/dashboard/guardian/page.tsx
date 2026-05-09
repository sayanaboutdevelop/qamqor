"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import AssistantPanel from "@/app/components/AssistantPanel";
import {
  type AppState,
  type Language,
  findLinkedElder,
  readState,
  t,
  writeState,
} from "@/app/lib/qamqor";

const mapImage =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCqmqeVbcSRYQpXztbJtMgVXb55_YqYr7RnAE3BpZ7eVytCRAokYlr8Z5S4O-J-U7dvV1EqE0PxNqLcpW1etxgI4DqTwElyNV9YR2KZWoWHh6OGwYj4prNubd0B6GmNInNkNrPtY3Jkrnx7mRDEPppX4Ejp9g0CS5Bl5Kvr8q6Sn9Pr799w1JUQtUmlx0rvjaDnNx0y-UOya1AdSD5057BcQZ2wOtiGd9YSTYUo0fuz4V0rOnU9K8ilYCZBn2wApsCTqe1lH4ezCu-V";

export default function GuardianDashboardPage() {
  const router = useRouter();
  const [state, setState] = React.useState<AppState | null>(null);

  React.useEffect(() => {
    const next = readState();
    const user = next.users.find((item) => item.id === next.sessionUserId);
    if (!user || user.role !== "guardian") {
      router.replace("/");
      return;
    }
    setState(next);
  }, [router]);

  if (!state) {
    return <Loading />;
  }

  const guardian = state.users.find((item) => item.id === state.sessionUserId && item.role === "guardian");
  if (!guardian) {
    return <Loading />;
  }

  const elder = findLinkedElder(state, guardian);
  const copy = t[state.language];

  const setLanguage = (language: Language) => {
    const next = { ...state, language };
    setState(next);
    writeState(next);
  };

  const logout = () => {
    writeState({ ...state, sessionUserId: undefined });
    router.push("/");
  };

  if (!elder) {
    return (
      <main className="min-h-screen bg-[#f8f9fa]">
        <Header language={state.language} onLanguage={setLanguage} onLogout={logout} />
        <div className="mx-auto max-w-[1040px] px-5 py-10 md:px-20">
          <div className="qamqor-card rounded-[24px] p-8 text-[20px] font-semibold text-[#93000a]">{copy.noLinked}</div>
        </div>
      </main>
    );
  }

  const taken = elder.medications.filter((item) => item.taken);
  const pending = elder.medications.filter((item) => !item.taken);

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f8f9fa] text-[#191c1d]">
      <Header language={state.language} onLanguage={setLanguage} onLogout={logout} />

      <div className="mx-auto flex w-full max-w-[1440px] flex-col pb-28 md:h-[calc(100vh-80px)] md:flex-row md:pb-0">
        <section className="relative h-[420px] w-full shrink-0 bg-[#f3f4f5] md:h-full md:w-2/3 lg:w-3/4">
          <img
            alt={copy.location}
            src={mapImage}
            className="h-full w-full object-cover object-center opacity-80 grayscale-[20%]"
          />
          <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
            <div className="z-10 mb-2 grid h-16 w-16 animate-pulse place-items-center rounded-full border-4 border-white bg-[#003466] text-white shadow-[0_8px_24px_rgba(0,52,102,0.2)]">
              <span className="material-symbols-outlined !text-[34px]">elderly</span>
            </div>
            <div className="whitespace-nowrap rounded-full border border-[#d9dadb] bg-white px-4 py-2 shadow-lg">
              <p className="text-[18px] font-semibold text-[#191c1d]">
                {elder.name} • {state.language === "ru" ? "Дом" : "Үй"}
              </p>
            </div>
          </div>
          <div className="absolute bottom-6 right-6 flex flex-col gap-3">
            {["my_location", "add", "remove"].map((icon) => (
              <button key={icon} type="button" className="qamqor-focus grid h-14 w-14 place-items-center rounded-full border border-[#d9dadb] bg-white text-[#191c1d] shadow-lg">
                <span className="material-symbols-outlined">{icon}</span>
              </button>
            ))}
          </div>
        </section>

        <aside className="flex w-full flex-col gap-5 overflow-y-auto border-l border-[#d9dadb] bg-[#f8f9fa] p-5 md:h-full md:w-1/3 lg:w-1/4">
          <section className="flex items-center justify-between">
            <div>
              <h1 className="text-[28px] font-bold leading-tight text-[#191c1d]">{elder.name}</h1>
              <div className="mt-2 flex items-center gap-2 text-[#006971]">
                <span className="material-symbols-outlined">check_circle</span>
                <span className="text-[18px] font-semibold">{state.language === "ru" ? "В безопасности" : "Қауіпсіз"}</span>
              </div>
            </div>
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-[#e1e3e4] bg-[#d9e5e5] text-[#3e4949] shadow-sm">
              <span className="material-symbols-outlined !text-[36px]">account_circle</span>
            </div>
          </section>

          <div className="flex flex-col gap-4">
            <button className="qamqor-focus flex min-h-[64px] w-full items-center justify-center gap-3 rounded-xl bg-[#003466] text-white shadow-[0_8px_16px_rgba(0,52,102,0.15)] active:scale-[0.98]">
              <span className="material-symbols-outlined !text-[32px]">call</span>
              <span className="text-[28px] font-bold">{state.language === "ru" ? "Позвонить" : "Қоңырау"}</span>
            </button>
            <button className="qamqor-focus flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl border border-[#ba1a1a] bg-[#ffdad6] text-[#93000a] shadow-sm active:scale-[0.98]">
              <span className="material-symbols-outlined">emergency</span>
              <span className="text-[18px] font-semibold">{state.language === "ru" ? "Экстренный вызов" : "Жедел шақыру"}</span>
            </button>
          </div>

          <Panel title={state.language === "ru" ? "Статус здоровья" : "Денсаулық статусы"} icon="vital_signs">
            <div className="grid grid-cols-2 gap-4">
              <StatusTile icon="favorite" value="72" suffix={state.language === "ru" ? "уд/м" : "соқ/м"} label={state.language === "ru" ? "Пульс в норме" : "Пульс қалыпты"} tone="error" />
              <StatusTile icon="battery_6_bar" value="85%" label={state.language === "ru" ? "Заряд браслета" : "Білезік заряды"} tone="secondary" />
            </div>
          </Panel>

          <Panel title={copy.medicines} icon="medication" badge={state.language === "ru" ? "Сегодня" : "Бүгін"}>
            <div className="flex flex-col gap-3">
              {taken.slice(0, 2).map((medication) => (
                <MedicationRow key={medication.id} name={medication.name} detail={`${medication.schedule} • ${medication.dosage}`} done />
              ))}
              {pending.slice(0, 2).map((medication) => (
                <MedicationRow key={medication.id} name={medication.name} detail={`${medication.schedule} • ${copy.missed}`} />
              ))}
            </div>
          </Panel>

          <Panel title={state.language === "ru" ? "Уведомления" : "Хабарламалар"} icon="notifications">
            <div className="flex flex-col gap-4">
              <Notice text={state.language === "ru" ? `${elder.name} дома. Локация обновлена.` : `${elder.name} үйде. Локация жаңартылды.`} time="10:45" active />
              <Notice text={state.language === "ru" ? "Давление измерено: 120/80." : "Қан қысымы өлшенді: 120/80."} time={state.language === "ru" ? "Вчера, 19:30" : "Кеше, 19:30"} />
            </div>
          </Panel>

          <AssistantPanel language={state.language} userRole="guardian" elder={elder} compact />
        </aside>
      </div>

      <BottomNav labels={state.language === "ru" ? ["Home", "Assistant", "Reports", "Map"] : ["Басты", "Ассистент", "Есеп", "Карта"]} />
    </main>
  );
}

function Header({ language, onLanguage, onLogout }: { language: Language; onLanguage: (language: Language) => void; onLogout: () => void }) {
  return (
    <header className="sticky top-0 z-50 flex min-h-20 w-full items-center justify-between bg-white px-5 py-4 shadow-sm md:px-20">
      <div className="text-[30px] font-bold tracking-tight text-[#003466] md:text-[36px]">Qamqor</div>
      <div className="flex items-center gap-2">
        {(["ru", "kz"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onLanguage(item)}
            className={`qamqor-focus rounded-full px-3 py-2 text-[16px] font-bold uppercase ${
              language === item ? "bg-[#003466] text-white" : "bg-[#edeeef] text-[#424750]"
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

function Panel({ title, icon, badge, children }: { title: string; icon: string; badge?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[20px] border border-[#e1e3e4] bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-[18px] font-semibold text-[#424750]">
          <span className="material-symbols-outlined">{icon}</span>
          {title}
        </h2>
        {badge && <span className="rounded-full bg-[#e1e3e4] px-3 py-1 text-[14px] font-semibold text-[#424750]">{badge}</span>}
      </div>
      {children}
    </section>
  );
}

function StatusTile({ icon, value, suffix, label, tone }: { icon: string; value: string; suffix?: string; label: string; tone: "error" | "secondary" }) {
  return (
    <div className={`flex min-h-[110px] flex-col justify-between rounded-xl p-4 ${tone === "error" ? "bg-[#ffdad6]/40" : "bg-[#97edf7]/40"}`}>
      <span className={`material-symbols-outlined ${tone === "error" ? "text-[#ba1a1a]" : "text-[#006971]"}`}>{icon}</span>
      <div>
        <div className="text-[28px] font-bold text-[#191c1d]">
          {value} {suffix && <span className="text-[16px] font-normal text-[#424750]">{suffix}</span>}
        </div>
        <div className="mt-1 text-[14px] text-[#424750]">{label}</div>
      </div>
    </div>
  );
}

function MedicationRow({ name, detail, done = false }: { name: string; detail: string; done?: boolean }) {
  return (
    <div className={`flex items-center gap-4 rounded-xl border p-3 ${done ? "border-[#d9dadb] bg-[#f8f9fa]" : "relative overflow-hidden border-[#003466]/20 bg-[#1a4b84]/10"}`}>
      {!done && <div className="absolute bottom-0 left-0 top-0 w-1 bg-[#003466]" />}
      <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${done ? "bg-[#006971] text-white" : "border-2 border-[#c3c6d1] bg-white"}`}>
        {done && <span className="material-symbols-outlined !text-[20px]">check</span>}
      </div>
      <div className="min-w-0">
        <div className={`truncate text-[18px] font-semibold text-[#191c1d] ${done ? "line-through opacity-70" : ""}`}>{name}</div>
        <div className={`text-[14px] ${done ? "text-[#424750]" : "font-bold text-[#003466]"}`}>{detail}</div>
      </div>
    </div>
  );
}

function Notice({ text, time, active = false }: { text: string; time: string; active?: boolean }) {
  return (
    <div className="flex gap-3">
      <div className={`mt-2 h-2 w-2 shrink-0 rounded-full ${active ? "bg-[#006971]" : "bg-[#c3c6d1]"}`} />
      <div>
        <p className="text-[18px] leading-snug text-[#191c1d]">{text}</p>
        <p className="mt-1 text-[14px] text-[#424750]">{time}</p>
      </div>
    </div>
  );
}

function BottomNav({ labels }: { labels: string[] }) {
  const icons = ["home", "smart_toy", "description", "location_on"];
  return (
    <nav className="fixed bottom-0 left-0 z-50 flex h-24 w-full items-center justify-around rounded-t-xl bg-white px-6 shadow-[0_-4px_12px_rgba(0,52,102,0.08)] md:hidden">
      {labels.map((label, index) => (
        <a
          key={label}
          href="#"
          className={`flex min-w-[78px] flex-col items-center justify-center rounded-xl px-3 py-2 ${
            index === 0 ? "bg-[#97edf7] text-[#006d76]" : "text-[#424750]"
          }`}
        >
          <span className="material-symbols-outlined !text-[28px]">{icons[index]}</span>
          <span className="text-[14px] font-semibold">{label}</span>
        </a>
      ))}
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
