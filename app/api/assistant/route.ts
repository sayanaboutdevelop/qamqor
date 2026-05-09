import { NextResponse } from "next/server";

type AssistantRequest = {
  message?: string;
  language?: "ru" | "kz";
  userRole?: "guardian" | "elder";
  elderContext?: unknown;
};

export async function POST(request: Request) {
  const body = (await request.json()) as AssistantRequest;
  const message = body.message?.trim();

  if (!message) {
    return NextResponse.json({ answer: "Введите вопрос." }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      answer:
        body.language === "kz"
          ? "Демо жауап: дәрілерді тек дәрігер тағайындаған кесте бойынша қабылдаңыз. Дозаны өзгертпеңіз және қауіпті белгілер болса жедел жәрдемге хабарласыңыз."
          : "Демо-ответ: принимайте лекарства только по назначенному врачом графику. Не меняйте дозировку самостоятельно, а при опасных симптомах обратитесь за срочной медицинской помощью.",
    });
  }

  const systemPrompt =
    body.language === "kz"
      ? "Сен Qamqor қосымшасының медициналық анықтамалық ассистентісің. Қазақша немесе орысша қысқа әрі түсінікті жауап бер. Диагноз қойма, ем тағайындама. Дәрі туралы сұраса, жалпы мақсатын, әдеттегі қабылдау ережелерін және дәрігер/нұсқаулық маңызын түсіндір. Қауіпті симптомдар болса дәрігерге немесе жедел жәрдемге жүгінуді айт."
      : "Ты справочный медицинский ассистент приложения Qamqor. Отвечай кратко, спокойно и понятно на русском или казахском. Не ставь диагноз и не назначай лечение. Если спрашивают о лекарстве, объясни общее назначение, типичные правила приема и важность инструкции/назначения врача. При опасных симптомах советуй обратиться к врачу или в скорую.";

  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content: `${systemPrompt}\n\nКонтекст пользователя: ${JSON.stringify({
            userRole: body.userRole,
            elderContext: body.elderContext,
          })}`,
        },
        { role: "user", content: message },
      ],
    }),
  });

  if (!response.ok) {
    return NextResponse.json(
      {
        answer:
          body.language === "kz"
            ? "ИИ уақытша қолжетімсіз. Қауіпсіздік үшін дәрігер кеңесіне сүйеніңіз."
            : "ИИ временно недоступен. Для безопасности ориентируйтесь на рекомендации врача.",
      },
      { status: 200 }
    );
  }

  const data = (await response.json()) as {
    output_text?: string;
    output?: Array<{ content?: Array<{ text?: string }> }>;
  };
  const answer =
    data.output_text ||
    data.output?.flatMap((item) => item.content ?? []).map((item) => item.text).filter(Boolean).join("\n") ||
    "";

  return NextResponse.json({ answer });
}
