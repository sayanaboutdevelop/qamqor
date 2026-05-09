const subjects = [
  "История Казахстана",
  "Математическая грамотность",
  "Грамотность чтения",
  "Математика",
  "Информатика",
];

export default function TopBar() {
  return (
    <header className="flex h-[68px] items-center justify-between border-b border-white/10 bg-black/80 px-6 backdrop-blur">
      <div className="flex items-center gap-8">
        <h1 className="font-[var(--font-work-sans)] text-[15px] font-semibold uppercase tracking-[0.34em] text-primary">
          UNT Precision
        </h1>
        <nav className="hidden items-center gap-6 lg:flex">
          {subjects.map((subject) => {
            const isActive = subject === "Информатика";
            return (
              <button
                key={subject}
                type="button"
                className={`pb-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors ${
                  isActive
                    ? "border-b border-primary text-primary"
                    : "text-on-surface-variant hover:text-primary"
                }`}
              >
                {subject}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 border border-white/10 bg-surface-container-high px-3 py-1.5 text-primary">
          <span className="material-symbols-outlined !text-[18px]">timer</span>
          <span className="font-[var(--font-fira-code)] text-xs font-semibold">54:12</span>
        </div>
        <button
          type="button"
          className="p-2 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-primary"
        >
          <span className="material-symbols-outlined !text-[18px]">help</span>
        </button>
        <div className="flex h-9 w-9 items-center justify-center border border-white/15 bg-primary-fixed text-xs font-semibold text-primary">
          А
        </div>
      </div>
    </header>
  );
}
