"use server";

import { z } from "zod";
import type { FormState } from "@/lib/form-state";
import { topics } from "@/lib/topics";
import { run } from "../db";
import { fields, isBot, parse, tooMany } from "../forms";
import { isRateLimited } from "../rate-limit";

export async function sendMessage(_: FormState, formData: FormData): Promise<FormState> {
  const done: FormState = { status: "success", message: "Message sent. We'll reply to the email address you gave." };
  if (isBot(formData)) return done;
  const { data, state } = parse(
    z.object({
      name: fields.name,
      email: fields.email,
      topic: z.enum(Object.keys(topics) as [keyof typeof topics], "Choose a topic."),
      body: z
        .string()
        .trim()
        .min(10, "Tell us a little more, at least 10 characters.")
        .max(4000, "Use 4,000 characters or fewer."),
    }),
    formData,
  );
  if (state) return state;
  if (await isRateLimited("message", 5, 60)) return tooMany(formData);
  await run("INSERT INTO messages (name, email, topic, body) VALUES (?, ?, ?, ?)", [
    data.name,
    data.email,
    data.topic,
    data.body,
  ]);
  return done;
}

export async function subscribe(_: FormState, formData: FormData): Promise<FormState> {
  const done: FormState = { status: "success", message: "You're on the list." };
  if (isBot(formData)) return done;
  const { data, state } = parse(z.object({ email: fields.email }), formData);
  if (state) return { ...state, message: undefined };
  if (await isRateLimited("subscribe", 10, 60)) return tooMany(formData);
  await run("INSERT INTO subscribers (email) VALUES (?) ON CONFLICT (email) DO NOTHING", [data.email]);
  return done;
}
