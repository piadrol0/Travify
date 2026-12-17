import "server-only";
import { z } from "zod";
import type { FormState } from "@/lib/form-state";

export const fields = {
  name: z.string().trim().min(1, "Enter your name.").max(100, "Use 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(200, "Use 200 characters or fewer.")
    .pipe(z.email("Enter an email address, like name@example.com.")),
  password: z.string().min(10, "Use at least 10 characters.").max(200, "Use 200 characters or fewer."),
};

export const failed = (message: string, formData: FormData, errors?: Record<string, string>): FormState => {
  const values: Record<string, string> = {};
  for (const [name, value] of formData) {
    if (typeof value === "string" && !name.startsWith("$") && !/password/i.test(name)) values[name] = value;
  }
  return { status: "error", message, errors, values };
};

type Parsed<T> = { data: T; state?: never } | { data?: never; state: FormState };

export function parse<S extends z.ZodType>(schema: S, formData: FormData): Parsed<z.infer<S>> {
  const result = schema.safeParse(Object.fromEntries(formData));
  if (result.success) return { data: result.data };
  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) errors[String(issue.path[0])] ??= issue.message;
  return { state: failed("Check the highlighted fields and try again.", formData, errors) };
}

/** A hidden field that people never see. Anything in it means a bot filled the form. */
export const isBot = (formData: FormData) => Boolean(formData.get("company_site"));

export const tooMany = (formData: FormData) =>
  failed("That's a lot of tries in a short time. Wait a few minutes, then try again.", formData);
