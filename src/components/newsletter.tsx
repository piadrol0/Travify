import Image from "next/image";
import surf from "@/images/surf-aerial.webp";
import { subscribe } from "@/server/actions/messages";
import { ActionForm, TextField } from "./action-form";

export function Newsletter() {
  return (
    <section className="wrap my-20 sm:my-28">
      <div className="grid overflow-hidden rounded-2xl bg-ink text-white md:grid-cols-[1.2fr_1fr]">
        <div className="p-7 sm:p-12">
          <h2 className="text-heading">Reach out anytime for trips or info</h2>
          <p className="mt-4 max-w-md text-shallows">
            Leave your email and we&apos;ll write when the season opens somewhere good.
          </p>
          <div className="mt-8 max-w-md rounded-xl bg-white p-5 text-ink">
            <ActionForm
              action={subscribe}
              submitLabel="Sign up"
              pendingLabel="Signing up…"
              hideWhenDone
              className="space-y-4"
            >
              <TextField label="Email" name="email" type="email" autoComplete="email" required />
            </ActionForm>
          </div>
        </div>
        <div className="relative min-h-56">
          <Image
            src={surf}
            alt="Surfers and breaking waves along a beach, seen from above"
            fill
            sizes="(min-width: 768px) 34rem, 100vw"
            quality={60}
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
