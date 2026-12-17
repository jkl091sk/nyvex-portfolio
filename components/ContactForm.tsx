"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { Check, Copy, Send, LoaderCircle } from "lucide-react";
import { C, EMAIL, Lang } from "../lib/content";

type FormValues = {
  n: string;
  e: string;
  t: string;
  m: string;
};

type ApiResponse = {
  ok?: boolean;
  error?: string;
  details?: string;
  telegramCode?: number;
};

export function CopyEmail({ l }: { l: Lang }) {
  const [copied, setCopied] = useState(false);
  const f = C[l].form;

  async function copy() {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-4">
      <a
        className="break-all text-lg underline decoration-violet-400 underline-offset-8 md:text-2xl"
        href={"mailto:" + EMAIL}
      >
        {EMAIL}
      </a>
      <button type="button" className="btn" onClick={copy}>
        {copied ? <Check size={16} /> : <Copy size={16} />}
        {copied ? f.copied : f.copy}
      </button>
    </div>
  );
}

export default function ContactForm({ l }: { l: Lang }) {
  const c = C[l];
  const f = c.form;
  const [values, setValues] = useState<FormValues>({
    n: "",
    e: "",
    t: c.services[0][0],
    m: "",
  });
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [status, setStatus] = useState("");
  const [failed, setFailed] = useState(false);

  const update =
    (key: keyof FormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setValues((current) => ({ ...current, [key]: event.target.value }));
    };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || sent) return;

    setPending(true);
    setFailed(false);
    setStatus("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        cache: "no-store",
        credentials: "same-origin",
        body: JSON.stringify({
          name: values.n,
          email: values.e,
          subject: values.t,
          message: values.m,
          // Empty honeypot field for simple bot filtering.
          website: "",
        }),
      });

      let data: ApiResponse = {};
      try {
        data = (await response.json()) as ApiResponse;
      } catch {
        throw new Error(
          l === "ua"
            ? "Сервер повернув некоректну відповідь."
            : "The server returned an invalid response.",
        );
      }

      if (!response.ok || data.ok !== true) {
        const detail = data.details
          ? data.details + (data.telegramCode ? " (Telegram " + data.telegramCode + ")" : "")
          : "";
        const reason = data.error || "HTTP " + response.status;

        if (detail) {
          throw new Error(
            (l === "ua" ? "Помилка Telegram: " : "Telegram error: ") + detail,
          );
        }
        throw new Error(reason);
      }

      setSent(true);
      setStatus(
        l === "ua"
          ? "Повідомлення успішно надіслано!"
          : "Message sent successfully!",
      );
      setValues({ n: "", e: "", t: c.services[0][0], m: "" });
    } catch (error) {
      setFailed(true);
      const reason = error instanceof Error ? error.message : "Network error";

      const messages: Record<string, string> =
        l === "ua"
          ? {
              "Telegram delivery is not configured":
                "Telegram не налаштований на сервері. Перевірте Secrets у Cloudflare.",
              "Origin not allowed": "Сервер відхилив запит через домен.",
              "Invalid origin": "Некоректне джерело запиту.",
              "JSON required": "Сервер отримав некоректний формат запиту.",
              "Invalid JSON": "Не вдалося прочитати дані форми.",
              "Invalid fields": "Перевірте правильність заповнення полів.",
              "Payload too large": "Повідомлення занадто велике.",
              "Telegram timeout": "Telegram не відповів вчасно. Спробуйте ще раз.",
              "Telegram connection failed":
                "Сервер не зміг з'єднатися з Telegram.",
            }
          : {
              "Telegram delivery is not configured":
                "Telegram is not configured on the server. Check Cloudflare Secrets.",
              "Origin not allowed": "The server rejected the request domain.",
              "Invalid origin": "The request origin is invalid.",
              "JSON required": "The server received an invalid request format.",
              "Invalid JSON": "The form data could not be read.",
              "Invalid fields": "Please check the form fields.",
              "Payload too large": "The message is too large.",
              "Telegram timeout": "Telegram did not respond in time. Please retry.",
              "Telegram connection failed":
                "The server could not connect to Telegram.",
            };

      setStatus(
        messages[reason] ||
          (l === "ua" ? "Помилка надсилання: " : "Sending error: ") + reason,
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="glass space-y-8 rounded-sm p-6 md:p-10">
      <label className="block">
        <span className="d text-xs text-violet-300">{f.name}</span>
        <input
          required
          maxLength={100}
          className="field"
          value={values.n}
          onChange={update("n")}
          autoComplete="name"
        />
      </label>

      <label className="block">
        <span className="d text-xs text-violet-300">{f.mail}</span>
        <input
          required
          type="email"
          maxLength={180}
          className="field"
          value={values.e}
          onChange={update("e")}
          autoComplete="email"
        />
      </label>

      <label className="block">
        <span className="d text-xs text-violet-300">{f.type}</span>
        <select className="field" value={values.t} onChange={update("t")}>
          {[...c.services.map((service) => service[0]), f.other].map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="d text-xs text-violet-300">{f.msg}</span>
        <textarea
          required
          maxLength={5000}
          rows={5}
          className="field"
          value={values.m}
          onChange={update("m")}
        />
      </label>

      <label className="flex items-start gap-3 text-sm text-white/60">
        <input required type="checkbox" className="mt-1 accent-violet-400" />
        <span>
          {l === "ua" ? "Я погоджуюся з" : "I agree to the"}{" "}
          <a className="link text-violet-300" href={"/" + l + "/privacy-policy/"}>
            {c.priv}
          </a>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-5">
        <button className="btn btn-big" type="submit" disabled={pending || sent}>
          {pending ? (
            <LoaderCircle className="animate-spin" size={18} />
          ) : (
            <Send size={18} />
          )}
          {sent ? (l === "ua" ? "Надіслано" : "Sent") : f.send}
        </button>
        <p
          aria-live="polite"
          role={failed ? "alert" : "status"}
          className={`max-w-xs text-xs ${failed ? "text-rose-300" : "text-white/50"}`}
        >
          {status || f.hint}
        </p>
      </div>
    </form>
  );
}
