type Env = { TELEGRAM_BOT_TOKEN?: string; TELEGRAM_CHAT_ID?: string; TURNSTILE_SECRET_KEY?: string };
type Context = { request: Request; env: Env };

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  const json = (data: unknown, status = 200) =>
    new Response(JSON.stringify(data), {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    });

  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
    return json({ error: "Telegram delivery is not configured" }, 503);
  }

  try {
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== new URL(request.url).host) {
      return json({ error: "Origin not allowed" }, 403);
    }
    if (!request.headers.get("content-type")?.includes("application/json")) {
      return json({ error: "JSON required" }, 415);
    }
    const length = Number(request.headers.get("content-length") || 0);
    if (length > 15000) return json({ error: "Payload too large" }, 413);

    let data: Record<string, unknown>;
    try {
      data = (await request.json()) as Record<string, unknown>;
    } catch {
      return json({ error: "Invalid JSON" }, 400);
    }

    const clean = (key: string, max: number) =>
      typeof data[key] === "string" ? (data[key] as string).trim().slice(0, max) : "";
    const name = clean("name", 100);
    const email = clean("email", 180);
    const subject = clean("subject", 180);
    const message = clean("message", 5000);
    const website = clean("website", 100);

    if (website) return json({ ok: true });
    if (
      !name ||
      !email ||
      !subject ||
      !message ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return json({ error: "Invalid fields" }, 400);
    }

    if (env.TURNSTILE_SECRET_KEY) {
      const token = clean("turnstile", 2048);
      if (!token) return json({ error: "Challenge required" }, 403);
      const form = new FormData();
      form.set("secret", env.TURNSTILE_SECRET_KEY);
      form.set("response", token);
      const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: form,
      });
      const verification = (await verify.json()) as { success?: boolean };
      if (!verification.success) return json({ error: "Challenge failed" }, 403);
    }

    const escapeHtml = (value: string) =>
      value.replace(/[&<>]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[char] || char);
    const text =
      "<b>New NYVEX website message</b>\n\n" +
      "<b>Name:</b> " + escapeHtml(name) + "\n" +
      "<b>Email:</b> " + escapeHtml(email) + "\n" +
      "<b>Subject:</b> " + escapeHtml(subject) + "\n\n" +
      escapeHtml(message);

    const telegramResponse = await fetch(
      "https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      },
    );

    const result = (await telegramResponse.json()) as {
      ok?: boolean;
      error_code?: number;
      description?: string;
    };

    if (!telegramResponse.ok || !result.ok) {
      // Never log the bot token, chat ID, or submitted message.
      console.error("NYVEX Telegram send failed", {
        http_status: telegramResponse.status,
        telegram_error_code: result.error_code,
        telegram_description: result.description || "No description returned",
      });
      return json(
        {
          error: "Telegram delivery failed",
          details: result.description || "Telegram returned an unspecified error",
          telegramCode: result.error_code || telegramResponse.status,
        },
        502,
      );
    }

    return json({ ok: true });
  } catch (error) {
    console.error("NYVEX contact endpoint failed", {
      message: error instanceof Error ? error.message : "Unknown server error",
    });
    return json({ error: "Contact service failed" }, 500);
  }
}
