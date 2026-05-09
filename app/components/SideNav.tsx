"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { NavSection } from "./dashboard-context";
import { useDashboardUI } from "./dashboard-context";

type NavItem = {
  id: NavSection;
  label: string;
  icon: string;
  href?: string;
};

const topItems: NavItem[] = [
  { id: "profile", label: "Профиль", icon: "person", href: "/dashboard/profile" },
  { id: "sections", label: "Разделы", icon: "list_alt", href: "/dashboard/quiz" },
  { id: "answer-grid", label: "Ответная сетка", icon: "grid_view" },
  { id: "calculator", label: "Калькулятор", icon: "calculate", href: "/dashboard/calculator" },
  { id: "python-tool", label: "Python Инструмент", icon: "terminal" },
];

const bottomItems: NavItem[] = [
  { id: "settings", label: "Настройки", icon: "settings" },
  { id: "logout", label: "Выход", icon: "logout" },
];

export default function SideNav() {
  const {
    activeNav,
    setActiveNav,
    setIsPythonIdeVisible,
    togglePythonTool,
  } = useDashboardUI();
  const pathname = usePathname();
  const router = useRouter();

  const onClickItem = (item: NavItem) => {
    if (item.id === "python-tool") {
      if (!pathname.startsWith("/dashboard/quiz")) {
        router.push("/dashboard/quiz");
      }
      togglePythonTool();
      return;
    }

    setActiveNav(item.id);
    setIsPythonIdeVisible(false);
  };

  const itemClasses = (isActive: boolean) =>
    `group flex w-full items-center gap-3 border-l px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] transition-all ${
      isActive
        ? "border-primary bg-primary-fixed text-primary shadow-[0_0_28px_rgba(238,243,238,0.06)]"
        : "border-transparent text-on-surface-variant hover:bg-surface-container-high hover:text-primary"
    }`;

  const isRouteActive = (item: NavItem) => {
    if (item.id === "python-tool") {
      return pathname.startsWith("/dashboard/quiz") && activeNav === "python-tool";
    }
    if (item.href) {
      return pathname.startsWith(item.href);
    }
    return activeNav === item.id;
  };

  return (
    <>
    <aside className="hidden w-[280px] shrink-0 flex-col border-r border-white/10 bg-[#090a09] py-6 shadow-[18px_0_60px_rgba(0,0,0,0.28)] md:flex">
      <div className="px-5 pb-6">
        <h2 className="font-[var(--font-work-sans)] text-sm font-semibold uppercase tracking-[0.26em] text-primary">
          Exam Control
        </h2>
        <p className="mt-2 font-[var(--font-fira-code)] text-[10px] font-medium uppercase tracking-[0.18em] text-on-surface-variant">
          ID: 29384-ENT
        </p>
      </div>

      <nav className="flex flex-1 flex-col gap-1">
        {topItems.map((item) => (
          <div key={item.id}>
            {item.href ? (
              <Link
                href={item.href}
                className={itemClasses(isRouteActive(item))}
                onClick={() => onClickItem(item)}
              >
                <span className="material-symbols-outlined !text-[20px]">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            ) : (
              <button
                type="button"
                className={itemClasses(isRouteActive(item))}
                onClick={() => onClickItem(item)}
              >
                <span className="material-symbols-outlined !text-[20px]">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            )}
          </div>
        ))}
      </nav>

      <div className="mt-6 flex flex-col gap-1">
        {bottomItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={itemClasses(activeNav === item.id)}
            onClick={() => onClickItem(item)}
          >
            <span className="material-symbols-outlined !text-[20px]">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </aside>
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-white/10 bg-black/95 md:hidden">
      {topItems.map((item) => {
        const active = isRouteActive(item);
        const content = (
          <>
            <span className="material-symbols-outlined !text-[18px]">{item.icon}</span>
            <span className="mt-1 max-w-full truncate text-[9px] font-semibold uppercase tracking-[0.08em]">
              {item.label}
            </span>
          </>
        );

        const className = `flex min-h-[64px] flex-col items-center justify-center px-1 text-center transition-colors ${
          active ? "bg-primary-fixed text-primary" : "text-on-surface-variant"
        }`;

        return item.href ? (
          <Link
            key={item.id}
            href={item.href}
            className={className}
            onClick={() => onClickItem(item)}
          >
            {content}
          </Link>
        ) : (
          <button
            key={item.id}
            type="button"
            className={className}
            onClick={() => onClickItem(item)}
          >
            {content}
          </button>
        );
      })}
    </nav>
    </>
  );
}
