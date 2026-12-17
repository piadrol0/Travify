export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  errors?: Record<string, string>;
  /** What the person typed, so a failed form keeps its contents. */
  values?: Record<string, string>;
};

export const idle: FormState = { status: "idle" };
