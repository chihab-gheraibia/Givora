"use client";

import { Mail, Send } from "lucide-react";
import { useState } from "react";

const topics = ["Donor support", "Organisation", "Press", "Security", "Something else"];

export function ContactForm() {
  const [topic, setTopic] = useState(topics[0]);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [opened, setOpened] = useState(false);

  const mailbox =
    topic === "Donor support"
      ? "support@givora.example"
      : topic === "Press"
        ? "press@givora.example"
        : topic === "Security"
          ? "security@givora.example"
          : "hello@givora.example";

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const subject = encodeURIComponent("Givora — " + topic);
    const body = encodeURIComponent(message + "\n\nFrom: " + email);
    window.location.href = "mailto:" + mailbox + "?subject=" + subject + "&body=" + body;
    setOpened(true);
  }

  return (
    <section className="glass rounded-3xl p-7 md:p-9" aria-labelledby="contact-form-heading">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-mint/10 text-mint">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="contact-form-heading" className="text-lg font-extrabold">Or write to us directly</h2>
          <p className="text-sm text-muted">Opens your email app with everything filled in. No backend, no tracking.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="contact-topic" className="mb-2 block text-sm font-bold">What is this about?</label>
          <select id="contact-topic" className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>
            {topics.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="contact-email" className="mb-2 block text-sm font-bold">Your email <span className="text-coral">*</span></label>
          <input id="contact-email" type="email" required className="field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="md:col-span-2">
          <label htmlFor="contact-message" className="mb-2 block text-sm font-bold">Message <span className="text-coral">*</span></label>
          <textarea id="contact-message" required rows={5} className="field resize-y" placeholder="One or two sentences is enough." value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
        <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-muted">Sending to {mailbox}</p>
          <button type="submit" className="btn btn-primary">
            Open email <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {opened && (
          <p role="status" className="md:col-span-2 rounded-2xl border border-mint/30 bg-mint/10 p-4 text-sm text-mint">
            Your email app should be open now. If it did not, write to {mailbox} directly.
          </p>
        )}
      </form>
    </section>
  );
}
