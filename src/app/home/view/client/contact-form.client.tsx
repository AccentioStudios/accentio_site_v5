"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/excelsior";
import type { HomeCopy } from "@/feature/core/home/domain/entity/home.entity";

/** Mail apps drop long mailto links (Windows cuts them near 2,000 characters). */
const MESSAGE_MAX = 900;

/**
 * Contact form. The site has no message endpoint, so submitting opens the
 * visitor's mail app with the message written, and then a hint says what to do next.
 */
export function ContactForm({ email, topics, copy }: { email: string; topics: string[]; copy: HomeCopy["contact"] }) {
  const [opened, setOpened] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name")).trim();
    const message = String(data.get("message")).trim();
    const topic = data.get("topic");

    const lines = [message, ""];
    if (topic) lines.push(`${copy.topicLabel}: ${topic}`);
    lines.push(name);

    const subject = encodeURIComponent(`${copy.mailSubject}: ${name}`);
    const body = encodeURIComponent(lines.join("\r\n"));
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    setOpened(true);
  }

  return (
    <form className="sb-form" onSubmit={handleSubmit}>
      <div className="sb-field">
        <label htmlFor="contact-name">{copy.nameLabel}</label>
        {/* the pattern rejects a name made only of spaces */}
        <input id="contact-name" name="name" className="sb-input" autoComplete="name" required pattern=".*\S.*" maxLength={80} />
      </div>
      <fieldset className="sb-topic">
        <legend>{copy.topicLabel} {copy.optional}</legend>
        {topics.map((option) => (
          <label key={option} className="sb-topic-option">
            <input type="radio" name="topic" value={option} />
            {option}
          </label>
        ))}
      </fieldset>
      <div className="sb-field sb-form-wide">
        <label htmlFor="contact-message">{copy.messageLabel}</label>
        <textarea id="contact-message" name="message" className="sb-input" rows={3} required maxLength={MESSAGE_MAX} />
      </div>
      <div className="sb-form-wide sb-form-actions">
        <Button type="submit" variant="brand" size="lg" pill>
          {copy.send}
        </Button>
        {/* always in the page, so that screen readers announce the hint when it comes */}
        <p role="status" className="sb-small">{opened && copy.openedHint}</p>
      </div>
    </form>
  );
}
