"use client";

import * as React from "react";

export type NavSection =
  | "profile"
  | "sections"
  | "answer-grid"
  | "calculator"
  | "python-tool"
  | "settings"
  | "logout";

type DashboardUIContextValue = {
  activeNav: NavSection;
  isPythonIdeVisible: boolean;
  setActiveNav: React.Dispatch<React.SetStateAction<NavSection>>;
  setIsPythonIdeVisible: React.Dispatch<React.SetStateAction<boolean>>;
  togglePythonTool: () => void;
};

const DashboardUIContext = React.createContext<DashboardUIContextValue | null>(
  null
);

export function DashboardUIProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeNav, setActiveNav] = React.useState<NavSection>("sections");
  const [isPythonIdeVisible, setIsPythonIdeVisible] = React.useState(false);

  const togglePythonTool = React.useCallback(() => {
    setIsPythonIdeVisible((prev) => {
      const nextValue = !prev;
      setActiveNav(nextValue ? "python-tool" : "sections");
      return nextValue;
    });
  }, []);

  return (
    <DashboardUIContext.Provider
      value={{
        activeNav,
        isPythonIdeVisible,
        setActiveNav,
        setIsPythonIdeVisible,
        togglePythonTool,
      }}
    >
      {children}
    </DashboardUIContext.Provider>
  );
}

export function useDashboardUI() {
  const context = React.useContext(DashboardUIContext);
  if (!context) {
    throw new Error("useDashboardUI должен использоваться внутри DashboardUIProvider");
  }
  return context;
}
