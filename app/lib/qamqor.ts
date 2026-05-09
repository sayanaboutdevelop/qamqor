"use client";

export type Language = "ru" | "kz";
export type UserRole = "guardian" | "elder";

export type Medication = {
  id: string;
  name: string;
  dosage: string;
  schedule: string;
  purpose: string;
  taken: boolean;
  lastTaken?: string;
};

export type LocationState = {
  lat: number;
  lng: number;
  accuracy?: number;
  updatedAt: string;
};

export type UserProfile = {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  linkedPhone: string;
  login: string;
  password: string;
  age?: string;
  notes?: string;
  emergencyContact?: string;
  medications: Medication[];
  location?: LocationState;
};

export type AppState = {
  users: UserProfile[];
  sessionUserId?: string;
  language: Language;
};

export const storageKey = "qamqor-state-v1";

export const t = {
  ru: {
    brand: "Qamqor",
    subtitle: "Забота рядом",
    guardian: "Опекун",
    elder: "Пожилой человек",
    login: "Логин",
    password: "Пароль",
    phone: "Телефон",
    linkedPhoneGuardian: "Номер пожилого человека",
    linkedPhoneElder: "Номер опекуна",
    name: "Имя",
    age: "Возраст",
    notes: "Заметки о здоровье",
    emergency: "Экстренный контакт",
    register: "Зарегистрироваться",
    signIn: "Войти",
    demoFill: "Заполнить демо",
    guardianDashboard: "Кабинет опекуна",
    elderDashboard: "Мой день",
    location: "Геолокация",
    medicines: "Лекарства",
    profile: "Общая информация",
    assistant: "ИИ-ассистент",
    taken: "Принято",
    missed: "Ожидает приема",
    markTaken: "Я принял лекарство",
    callGuardian: "Позвать опекуна",
    askPlaceholder: "Спросите про здоровье или лекарство...",
    send: "Отправить",
    logout: "Выйти",
    refreshLocation: "Обновить локацию",
    locationDenied: "Локация недоступна. Для демо показаны последние координаты.",
    firstGreeting: "Я ассистент этого приложения, чем могу помочь",
    safety: "Ответы ассистента справочные и не заменяют врача.",
    noLinked: "Связанный пользователь пока не найден. Проверьте номер телефона.",
  },
  kz: {
    brand: "Qamqor",
    subtitle: "Қамқорлық әрдайым жақын",
    guardian: "Қамқоршы",
    elder: "Қарт адам",
    login: "Логин",
    password: "Құпия сөз",
    phone: "Телефон",
    linkedPhoneGuardian: "Қарт адамның нөмірі",
    linkedPhoneElder: "Қамқоршы нөмірі",
    name: "Аты-жөні",
    age: "Жасы",
    notes: "Денсаулық туралы жазба",
    emergency: "Шұғыл байланыс",
    register: "Тіркелу",
    signIn: "Кіру",
    demoFill: "Демо толтыру",
    guardianDashboard: "Қамқоршы кабинеті",
    elderDashboard: "Менің күнім",
    location: "Геолокация",
    medicines: "Дәрілер",
    profile: "Жалпы ақпарат",
    assistant: "ИИ-ассистент",
    taken: "Қабылданды",
    missed: "Қабылдау керек",
    markTaken: "Дәріні қабылдадым",
    callGuardian: "Қамқоршыны шақыру",
    askPlaceholder: "Денсаулық немесе дәрі туралы сұраңыз...",
    send: "Жіберу",
    logout: "Шығу",
    refreshLocation: "Локацияны жаңарту",
    locationDenied: "Локация қолжетімсіз. Демо үшін соңғы координаттар көрсетілді.",
    firstGreeting: "Я ассистент этого приложения, чем могу помочь",
    safety: "Ассистент жауабы анықтамалық, дәрігерді алмастырмайды.",
    noLinked: "Байланыстырылған қолданушы табылмады. Телефон нөмірін тексеріңіз.",
  },
} satisfies Record<Language, Record<string, string>>;

export const seedMedications: Medication[] = [
  {
    id: "med-1",
    name: "Амлодипин",
    dosage: "5 мг",
    schedule: "08:00",
    purpose: "Контроль артериального давления",
    taken: false,
  },
  {
    id: "med-2",
    name: "Метформин",
    dosage: "500 мг",
    schedule: "13:00",
    purpose: "Контроль уровня сахара",
    taken: true,
    lastTaken: "Сегодня, 13:12",
  },
  {
    id: "med-3",
    name: "Витамин D",
    dosage: "1000 МЕ",
    schedule: "20:00",
    purpose: "Поддержка костной ткани",
    taken: false,
  },
];

export const defaultLocation: LocationState = {
  lat: 43.2389,
  lng: 76.8897,
  accuracy: 35,
  updatedAt: new Date().toISOString(),
};

export function createInitialState(): AppState {
  return {
    language: "ru",
    sessionUserId: undefined,
    users: [
      {
        id: "guardian-demo",
        role: "guardian",
        name: "Айжан Садыкова",
        phone: "+77010000001",
        linkedPhone: "+77020000002",
        login: "guardian",
        password: "1234",
        medications: [],
      },
      {
        id: "elder-demo",
        role: "elder",
        name: "Мария Ивановна",
        phone: "+77020000002",
        linkedPhone: "+77010000001",
        login: "elder",
        password: "1234",
        age: "72",
        notes: "Гипертония, контроль сахара. Аллергия на пенициллин.",
        emergencyContact: "+77010000001",
        medications: seedMedications,
        location: defaultLocation,
      },
    ],
  };
}

export function readState(): AppState {
  if (typeof window === "undefined") {
    return createInitialState();
  }
  const raw = window.localStorage.getItem(storageKey);
  if (!raw) {
    const initial = createInitialState();
    writeState(initial);
    return initial;
  }
  try {
    return JSON.parse(raw) as AppState;
  } catch {
    const initial = createInitialState();
    writeState(initial);
    return initial;
  }
}

export function writeState(state: AppState) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  }
}

export function normalizePhone(phone: string) {
  return phone.replace(/[^\d+]/g, "");
}

export function findLinkedElder(state: AppState, guardian: UserProfile) {
  return state.users.find(
    (user) =>
      user.role === "elder" &&
      normalizePhone(user.phone) === normalizePhone(guardian.linkedPhone)
  );
}

export function findLinkedGuardian(state: AppState, elder: UserProfile) {
  return state.users.find(
    (user) =>
      user.role === "guardian" &&
      normalizePhone(user.phone) === normalizePhone(elder.linkedPhone)
  );
}
