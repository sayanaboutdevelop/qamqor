"use client";

type QuestionStatusProps = {
  currentQuestionNumber: number;
  answeredMap: Record<number, boolean>;
  onQuestionSelect: (questionNumber: number) => void;
  onContinue: () => void;
  onNext: () => void;
};

export default function QuestionStatus({
  currentQuestionNumber,
  answeredMap,
  onQuestionSelect,
  onContinue,
  onNext,
}: QuestionStatusProps) {
  const totalSlots = 20;
  const numbers = Array.from({ length: totalSlots }, (_, index) => index + 1);

  return (
    <section className="border border-white/10 bg-surface-container-lowest p-6 shadow-academic-card">
      <div className="mb-4 flex items-center gap-3">
        <span className="h-px flex-1 bg-outline-variant/50" />
        <span className="font-[var(--font-fira-code)] text-[10px] font-semibold uppercase tracking-[0.28em] text-on-surface-variant">
          Response Matrix
        </span>
        <span className="h-px flex-1 bg-outline-variant/50" />
      </div>

      <div className="grid grid-cols-10 gap-2 xl:grid-cols-20">
        {numbers.map((number) => {
          const isCurrent = number === currentQuestionNumber;
          const isAnswered = !!answeredMap[number];
          const isClickable = number <= 3;

          return (
            <button
              key={number}
              type="button"
              disabled={!isClickable}
              onClick={() => onQuestionSelect(number)}
              className={`flex h-8 w-8 items-center justify-center border font-[var(--font-fira-code)] text-[11px] font-semibold transition ${
                isCurrent
                  ? "border-primary bg-primary text-black ring-1 ring-primary ring-offset-2 ring-offset-surface-container-lowest"
                  : isAnswered
                  ? "border-tertiary/60 bg-tertiary-fixed text-tertiary hover:opacity-85"
                  : isClickable
                  ? "border-white/10 bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                  : "cursor-not-allowed border-white/5 bg-surface-container-low text-outline"
              }`}
            >
              {number}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onContinue}
          className="border border-white/15 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-on-surface-variant transition hover:border-white/35 hover:bg-white/5 hover:text-primary"
        >
          Продолжить
        </button>
        <button
          type="button"
          onClick={onNext}
          className="bg-primary px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-black shadow-[0_0_34px_rgba(238,243,238,0.12)] transition hover:bg-white"
        >
          Следующий вопрос
        </button>
      </div>
    </section>
  );
}
