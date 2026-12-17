"use client";

import { useRef } from "react";
import { useFormStatus } from "react-dom";

type Props = {
  action: (formData: FormData) => Promise<void>;
  name: string;
  value: string;
  label: string;
  question: string;
  explanation: string;
  keepLabel: string;
};

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn bg-alert text-white hover:bg-ink">
      {label}
    </button>
  );
}

/** Asks before doing something that can't be undone. */
export function ConfirmButton({ action, name, value, label, question, explanation, keepLabel }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.showModal()}>
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="confirm-title"
        className="m-auto w-[min(28rem,calc(100vw-2.5rem))] rounded-2xl p-7 text-ink backdrop:bg-ink/60"
      >
        <h2 id="confirm-title" className="text-2xl">
          {question}
        </h2>
        <p className="mt-2">{explanation}</p>
        <form
          action={async (formData) => {
            await action(formData);
            dialog.current?.close();
          }}
          className="mt-6 flex flex-wrap gap-3"
        >
          <input type="hidden" name={name} value={value} />
          <Submit label={label} />
          <button type="button" className="btn btn-quiet" onClick={() => dialog.current?.close()}>
            {keepLabel}
          </button>
        </form>
      </dialog>
    </>
  );
}
