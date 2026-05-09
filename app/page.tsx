"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  type AppState,
  type Language,
  type UserProfile,
  type UserRole,
  createInitialState,
  defaultLocation,
  readState,
  seedMedications,
  t,
  writeState,
} from "./lib/qamqor";

type Step = "role" | "form";

const emptyForm = {
  name: "",
  phone: "",
  linkedPhone: "",
  login: "",
  password: "",
  age: "",
  notes: "",
  emergencyContact: "",
};

export default function HomePage() {
  const router = useRouter();
  const [state, setState] = React.useState<AppState>(() => createInitialState());
  const [step, setStep] = React.useState<Step>("role");
  const [role, setRole] = React.useState<UserRole>("elder");
  const [form, setForm] = React.useState(emptyForm);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    setState(readState());
  }, []);

  const copy = t[state.language];
  const isElder = role === "elder";

  const persist = (next: AppState) => {
    setState(next);
    writeState(next);
  };

  const setLanguage = (language: Language) => {
    persist({ ...state, language });
  };

  const openForm = (nextRole: UserRole) => {
    setRole(nextRole);
    setStep("form");
    setError("");
    setForm(emptyForm);
  };

  const routeToUser = (user: UserProfile, nextState: AppState) => {
    writeState(nextState);
    setState(nextState);
    router.push(user.role === "guardian" ? "/dashboard/guardian" : "/dashboard/elder");
  };

  const registerUser = (event?: React.FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    setError("");

    const required = [form.name, form.phone, form.linkedPhone, form.login, form.password];
    if (required.some((value) => !value.trim())) {
      setError(state.language === "ru" ? "Заполните обязательные поля" : "Міндетті өрістерді толтырыңыз");
      return;
    }

    const user: UserProfile = {
      id: `${role}-${Date.now()}`,
      role,
      name: form.name.trim(),
      phone: form.phone.trim(),
      linkedPhone: form.linkedPhone.trim(),
      login: form.login.trim(),
      password: form.password,
      age: isElder ? form.age.trim() || "72" : undefined,
      notes: isElder ? form.notes.trim() || "Контроль давления и сахара" : undefined,
      emergencyContact: isElder ? form.emergencyContact.trim() || form.linkedPhone.trim() : undefined,
      medications: isElder ? seedMedications : [],
      location: isElder ? defaultLocation : undefined,
    };

    routeToUser(user, {
      ...state,
      sessionUserId: user.id,
      users: [...state.users, user],
    });
  };

  const testRegistration = (nextRole: UserRole) => {
    const seed = nextRole === "guardian"
      ? state.users.find((item) => item.id === "guardian-demo")
      : state.users.find((item) => item.id === "elder-demo");
    if (!seed) {
      return;
    }
    routeToUser(seed, { ...state, sessionUserId: seed.id });
  };

  return (
    <main className="min-h-screen bg-[#f8f9fa] text-[#191c1d]">
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute right-[-8%] top-[-12%] h-[520px] w-[520px] rounded-full bg-[#9af0fa]/30 blur-[90px]" />
        <div className="absolute bottom-[-14%] left-[-8%] h-[460px] w-[460px] rounded-full bg-[#d5e3ff]/60 blur-[90px]" />
      </div>

      <div className="mx-auto flex min-h-screen w-full max-w-[1040px] flex-col px-5 py-6 md:px-20">
        <header className="flex items-center justify-between gap-4">
          {step === "form" ? (
            <button
              type="button"
              onClick={() => setStep("role")}
              className="qamqor-focus flex min-h-12 items-center gap-2 rounded-full px-4 py-2 text-[18px] font-semibold text-[#003466] hover:bg-[#edeeef]"
            >
              <span className="material-symbols-outlined !text-[28px]">arrow_back</span>
              {state.language === "ru" ? "Назад" : "Артқа"}
            </button>
          ) : (
            <div />
          )}
          <LanguageSwitch language={state.language} onChange={setLanguage} />
        </header>

        {step === "role" ? (
          <RoleSelection language={state.language} onSelect={openForm} onTest={testRegistration} />
        ) : (
          <RegistrationForm
            language={state.language}
            role={role}
            form={form}
            error={error}
            onChange={(field, value) => setForm((prev) => ({ ...prev, [field]: value }))}
            onSubmit={registerUser}
            onTest={() => testRegistration(role)}
          />
        )}
      </div>
    </main>
  );
}

function RoleSelection({
  language,
  onSelect,
  onTest,
}: {
  language: Language;
  onSelect: (role: UserRole) => void;
  onTest: (role: UserRole) => void;
}) {
  const ru = language === "ru";
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-10 pb-12">
      <div className="flex flex-col items-center gap-6 text-center">
        <LogoMark size="large" />
        <div>
          <h1 className="text-[30px] font-bold leading-tight text-[#191c1d] md:text-[36px]">
            {ru ? "Кто будет использовать приложение?" : "Қосымшаны кім қолданады?"}
          </h1>
          <p className="mt-3 text-[20px] leading-[1.5] text-[#424750]">
            {ru ? "Выберите вашу роль для настройки интерфейса" : "Интерфейсті баптау үшін рөліңізді таңдаңыз"}
          </p>
        </div>
      </div>

      <div className="grid w-full max-w-3xl grid-cols-1 gap-6 md:grid-cols-2">
        <RoleCard
          icon="elderly"
          title={ru ? "Я пожилой человек" : "Мен қарт адаммын"}
          text={ru ? "Крупный текст и простое управление" : "Үлкен мәтін және жеңіл басқару"}
          tone="primary"
          onClick={() => onSelect("elder")}
        />
        <RoleCard
          icon="volunteer_activism"
          title={ru ? "Я опекун" : "Мен қамқоршымын"}
          text={ru ? "Настройка заботы и мониторинг" : "Қамқорлықты баптау және бақылау"}
          tone="secondary"
          onClick={() => onSelect("guardian")}
        />
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => onTest("elder")}
          className="qamqor-focus min-h-[56px] rounded-xl bg-[#d5e3ff] px-5 text-[18px] font-semibold text-[#001c3b] shadow-sm"
        >
          {ru ? "Тест: пожилой" : "Тест: қарт адам"}
        </button>
        <button
          type="button"
          onClick={() => onTest("guardian")}
          className="qamqor-focus min-h-[56px] rounded-xl bg-[#9af0fa] px-5 text-[18px] font-semibold text-[#002023] shadow-sm"
        >
          {ru ? "Тест: опекун" : "Тест: қамқоршы"}
        </button>
      </div>
    </section>
  );
}

function RegistrationForm({
  language,
  role,
  form,
  error,
  onChange,
  onSubmit,
  onTest,
}: {
  language: Language;
  role: UserRole;
  form: typeof emptyForm;
  error: string;
  onChange: (field: keyof typeof emptyForm, value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onTest: () => void;
}) {
  const ru = language === "ru";
  const isElder = role === "elder";
  return (
    <section className="flex flex-1 flex-col items-center justify-center py-10">
      <div className="w-full max-w-[600px]">
        <div className="mb-6 text-center md:text-left">
          <h1 className="text-[30px] font-bold leading-tight text-[#191c1d] md:text-[36px]">
            {isElder
              ? ru ? "Регистрация пожилого человека" : "Қарт адамды тіркеу"
              : ru ? "Регистрация опекуна" : "Қамқоршыны тіркеу"}
          </h1>
          <p className="mt-3 text-[20px] leading-[1.5] text-[#424750]">
            {isElder
              ? ru ? "Создайте простой аккаунт и укажите номер опекуна." : "Жеңіл аккаунт құрып, қамқоршы нөмірін көрсетіңіз."
              : ru ? "Создайте аккаунт, чтобы помогать близкому человеку." : "Жақыныңызға көмектесу үшін аккаунт құрыңыз."}
          </p>
        </div>

        <form onSubmit={onSubmit} className="qamqor-card flex flex-col gap-6 rounded-[24px] p-6 md:p-8">
          <div className="flex justify-center">
            <div className={`grid h-20 w-20 place-items-center rounded-full ${isElder ? "bg-[#1a4b84] text-[#93bcfc]" : "bg-[#97edf7] text-[#006d76]"}`}>
              <span className="material-symbols-outlined !text-[44px]">{isElder ? "elderly" : "volunteer_activism"}</span>
            </div>
          </div>

          <Input icon="badge" label={ru ? "ФИО" : "Аты-жөні"} value={form.name} onChange={(value) => onChange("name", value)} placeholder={ru ? "Мария Ивановна" : "Мария Ивановна"} />
          <Input icon="person" label={ru ? "Логин" : "Логин"} value={form.login} onChange={(value) => onChange("login", value)} placeholder={isElder ? "elder" : "guardian"} />
          <Input icon="lock" label={ru ? "Пароль" : "Құпия сөз"} type="password" value={form.password} onChange={(value) => onChange("password", value)} placeholder="1234" />
          <Input icon="phone_iphone" label={ru ? "Ваш номер телефона" : "Сіздің телефон нөміріңіз"} value={form.phone} onChange={(value) => onChange("phone", value)} placeholder="+7 (___) ___-__-__" />

          <div className="rounded-lg border border-[#7ed4dd] bg-[#9af0fa]/30 p-4">
            <Input
              icon="contact_phone"
              label={isElder ? (ru ? "Номер телефона опекуна" : "Қамқоршы нөмірі") : (ru ? "Номер телефона подопечного" : "Қарт адамның нөмірі")}
              value={form.linkedPhone}
              onChange={(value) => onChange("linkedPhone", value)}
              placeholder="+7 (___) ___-__-__"
            />
            <p className="mt-3 flex gap-2 text-[18px] leading-[1.5] text-[#424750]">
              <span className="material-symbols-outlined text-[#006971]">info</span>
              {ru
                ? "Этот номер связывает два аккаунта и открывает мониторинг."
                : "Бұл нөмір екі аккаунтты байланыстырып, бақылауды ашады."}
            </p>
          </div>

          {isElder && (
            <>
              <Input icon="cake" label={ru ? "Возраст" : "Жасы"} value={form.age} onChange={(value) => onChange("age", value)} placeholder="72" />
              <Input icon="medical_information" label={ru ? "Заметки о здоровье" : "Денсаулық туралы жазба"} value={form.notes} onChange={(value) => onChange("notes", value)} placeholder={ru ? "Гипертония, контроль сахара" : "Қан қысымы, қант бақылауы"} />
            </>
          )}

          {error && <p className="rounded-lg bg-[#ffdad6] p-4 text-[18px] font-semibold text-[#93000a]">{error}</p>}

          <button
            type="submit"
            className="qamqor-focus mt-2 flex min-h-[72px] items-center justify-center gap-3 rounded-[20px] bg-[#003466] px-6 text-[28px] font-bold text-white shadow-[0_4px_16px_rgba(0,52,102,0.2)] active:scale-[0.98]"
          >
            <span className="material-symbols-outlined !text-[32px]">check_circle</span>
            {ru ? "Готово" : "Дайын"}
          </button>
          <button
            type="button"
            onClick={onTest}
            className="qamqor-focus min-h-[56px] rounded-xl bg-[#edeeef] px-5 text-[18px] font-semibold text-[#003466]"
          >
            {ru ? "Использовать тестовую регистрацию" : "Тест тіркеуді қолдану"}
          </button>
        </form>
      </div>
    </section>
  );
}

function RoleCard({
  icon,
  title,
  text,
  tone,
  onClick,
}: {
  icon: string;
  title: string;
  text: string;
  tone: "primary" | "secondary";
  onClick: () => void;
}) {
  const isPrimary = tone === "primary";
  return (
    <button
      type="button"
      onClick={onClick}
      className="qamqor-card qamqor-focus group flex min-h-[240px] flex-col items-center justify-center rounded-xl p-8 text-center transition hover:shadow-[0_12px_34px_rgba(0,52,102,0.14)]"
    >
      <div className={`mb-6 rounded-full p-6 shadow-sm transition group-hover:scale-105 ${isPrimary ? "bg-[#1a4b84] text-[#93bcfc]" : "bg-[#97edf7] text-[#006d76]"}`}>
        <span className="material-symbols-outlined !text-[52px]">{icon}</span>
      </div>
      <h2 className="text-[28px] font-bold leading-tight text-[#191c1d]">{title}</h2>
      <p className="mt-3 max-w-[230px] text-[18px] leading-[1.6] text-[#424750]">{text}</p>
    </button>
  );
}

function Input({
  label,
  value,
  onChange,
  placeholder,
  icon,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  icon: string;
  type?: string;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[18px] font-semibold leading-[1.4] text-[#191c1d]">{label}</span>
      <div className="flex min-h-[64px] items-center rounded-xl border border-[#c3c6d1] bg-[#f8f9fa] px-4 focus-within:border-2 focus-within:border-[#003466]">
        <span className="material-symbols-outlined mr-3 text-[#737781]">{icon}</span>
        <input
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 border-none bg-transparent p-0 text-[20px] leading-[1.5] text-[#191c1d] outline-none placeholder:text-[#737781] focus:ring-0"
        />
      </div>
    </label>
  );
}

function LanguageSwitch({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <div className="flex items-center gap-1 rounded-full border border-[#e1e3e4] bg-[#f3f4f5] p-1 shadow-sm">
      {[
        ["ru", "Русский"],
        ["kz", "Қазақша"],
      ].map(([value, label]) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value as Language)}
          className={`qamqor-focus rounded-full px-4 py-2 text-[18px] font-semibold transition ${
            language === value ? "bg-[#003466] text-white shadow-sm" : "text-[#424750] hover:bg-[#e7e8e9]"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function LogoMark({ size = "normal" }: { size?: "normal" | "large" }) {
  const dimension = size === "large" ? "h-36 w-36 md:h-40 md:w-40" : "h-16 w-16";
  return (
    <div className={`${dimension} grid place-items-center rounded-[32px] bg-[#d5e3ff] shadow-sm`}>
      <div className="grid h-[72%] w-[72%] place-items-center rounded-full bg-[#003466] text-white">
        <span className="material-symbols-outlined !text-[56px] md:!text-[64px]">health_and_safety</span>
      </div>
    </div>
  );
}
