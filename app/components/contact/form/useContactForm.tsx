import { useState, type FormEvent } from "react";

export type FormStatus = "idle" | "sending" | "success" | "error";

export function useContactForm(endpoint: string) {
  const [status, setStatus] = useState<FormStatus>("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget; // keep a reference before the await
    const data = Object.fromEntries(new FormData(form));

    setStatus("sending");

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Request failed");

      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return { status, handleSubmit };
}