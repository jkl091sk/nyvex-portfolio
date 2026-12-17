type Env = {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
};

type Context = {
  request: Request;
  env: Env;
};

type TelegramResponse = {
  ok?: boolean;
  error_code?: number;
  description?: string;
  result?: { message_id?: number };
};

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });

const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  const token = env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = env.TELEGRAM_CHAT_ID?.trim();

  if (!token || !chatId) {
    return json({ error: "Telegram delivery is not configured" }, 503);
  }

  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) {
        return json({ error: "Origin not allowed" }, 403);
      }
    } catch {
      return json({ error: "Invalid origin" }, 403);
    }
  }

  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) {
    return json({ error: "JSON required" }, 415);
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 16_000) {
    return json({ error: "Payload too large" }, 413);
  }

  let data: Record<string, unknown>;
  try {
    data = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  // Honeypot: silently accept bot submissions without forwarding them.
  if (clean(data.website, 200)) return json({ ok: true });

  const name = clean(data.name, 100);
  const email = clean(data.email, 180);
  const subject = clean(data.subject, 180);
  const message = clean(data.message, 5000);

  if (
    !name ||
    !email ||
    !subject ||
    !message ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return json({ error: "Invalid fields" }, 400);
  }

  // Plain text avoids Telegram HTML/Markdown entity parsing failures.
  const telegramText = [
    "New message from NYVEX website",
    "",
    "Name: " + name,
    "Email: " + email,
    "Subject: " + subject,
    "",
    "Message:",
    message,
  ].join("\n");

  try {
    const telegramResponse = await fetch(
      "https://api.telegram.org/bot" + token + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: telegramText,
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(12_000),
      },
    );

    let result: TelegramResponse;
    try {
      result = (await telegramResponse.json()) as TelegramResponse;
    } catch {
      console.error("NYVEX Telegram returned a non-JSON response", {
        http_status: telegramResponse.status,
      });
      return json(
        {
          error: "Telegram returned an invalid response",
          details: "Telegram API did not return valid JSON.",
          telegramCode: telegramResponse.status,
        },
        502,
      );
    }

    if (!telegramResponse.ok || result.ok !== true) {
      const description = result.description || "Telegram did not accept the message.";
      const code = result.error_code || telegramResponse.status;

      // Do not log the bot token, chat ID, email, or submitted message.
      console.error("NYVEX Telegram send failed", {
        http_status: telegramResponse.status,
        telegram_error_code: result.error_code,
        telegram_description: description,
      });

      return json(
        {
          error: "Telegram delivery failed",
          details: description,
          telegramCode: code,
        },
        502,
      );
    }

    return json({ ok: true, messageId: result.result?.message_id });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    console.error("NYVEX contact request failed", {
      reason: timedOut ? "Telegram request timed out" : "Telegram request failed",
    });
    return json(
      {
        error: timedOut ? "Telegram timeout" : "Telegram connection failed",
        details: timedOut
          ? "Telegram did not respond within 12 seconds."
          : "The server could not connect to Telegram.",
      },
      502,
    );
  }
}
