"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useId,
  useRef,
  type ComponentProps,
  type ReactNode,
} from "react";
import { idle, type FormState } from "@/lib/form-state";

const FormContext = createContext<FormState>(idle);

type ActionFormProps = {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  pendingLabel: string;
  children: ReactNode;
  className?: string;
  buttonClassName?: string;
  /** Replaces the fields once the form has been sent. */
  hideWhenDone?: boolean;
};

export function ActionForm({
  action,
  submitLabel,
  pendingLabel,
  children,
  className = "space-y-5",
  buttonClassName = "btn btn-primary w-full sm:w-auto",
  hideWhenDone = false,
}: ActionFormProps) {
  const [state, formAction, pending] = useActionState(action, idle);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.status !== "error") return;
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [state]);

  const message = (
    <p
      role={state.status === "error" ? "alert" : "status"}
      className={
        state.message
          ? state.status === "error"
            ? "font-semibold text-alert"
            : "font-semibold text-lagoon"
          : "sr-only"
      }
    >
      {state.message}
    </p>
  );
  if (hideWhenDone && state.status === "success") {
    return <div className="rounded-xl bg-shallows p-6 text-lg">{message}</div>;
  }

  return (
    <FormContext value={state}>
      <form ref={form} action={formAction} noValidate className={className}>
        {children}
        <div hidden>
          <label>
            Leave this empty
            <input name="company_site" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        {message}
        <button type="submit" disabled={pending} className={buttonClassName}>
          {pending ? pendingLabel : submitLabel}
        </button>
      </form>
    </FormContext>
  );
}

function useField(name: string, fallback: unknown) {
  const { errors, values } = useContext(FormContext);
  const id = useId();
  const error = errors?.[name];
  const value = values?.[name] ?? (fallback as string | number | undefined);
  return { id, error, value };
}

function Frame({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-note`} className="mt-1.5 text-sm text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-note`} className="mt-1.5 text-sm font-semibold text-alert">
          {error}
        </p>
      )}
    </div>
  );
}

type Extra = { label: string; name: string; hint?: string };

const described = (id: string, hint?: string, error?: string) => ({
  id,
  "aria-invalid": error ? true : undefined,
  "aria-describedby": hint || error ? `${id}-note` : undefined,
});

export function TextField({ label, hint, ...input }: Extra & ComponentProps<"input">) {
  const { id, error, value } = useField(input.name, input.defaultValue);
  return (
    <Frame id={id} label={label} hint={hint} error={error}>
      <input {...input} {...described(id, hint, error)} defaultValue={value} className="field" />
    </Frame>
  );
}

export function TextArea({ label, hint, ...input }: Extra & ComponentProps<"textarea">) {
  const { id, error, value } = useField(input.name, input.defaultValue);
  return (
    <Frame id={id} label={label} hint={hint} error={error}>
      <textarea rows={5} {...input} {...described(id, hint, error)} defaultValue={value} className="field" />
    </Frame>
  );
}

export function SelectField({ label, hint, children, ...input }: Extra & ComponentProps<"select">) {
  const { id, error, value } = useField(input.name, input.defaultValue);
  return (
    <Frame id={id} label={label} hint={hint} error={error}>
      {/* The key makes React restore the choice after a failed submit. */}
      <select key={String(value)} {...input} {...described(id, hint, error)} defaultValue={value} className="field">
        {children}
      </select>
    </Frame>
  );
}
