import Image from "next/image";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import shoreline from "@/images/shoreline.jpg";
import { getUser } from "@/server/auth";

/** Sends people who are already signed in to their account. */
export async function SkipIfSignedIn() {
  if (await getUser()) redirect("/account");
  return null;
}

export function AuthPanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid lg:min-h-[44rem] lg:grid-cols-2">
      <div className="px-5 py-14 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-md">
          <h1 className="mb-8 text-heading">{title}</h1>
          {children}
        </div>
      </div>
      <div className="relative hidden lg:block">
        <Image src={shoreline} alt="" fill sizes="50vw" quality={60} className="object-cover" />
      </div>
    </div>
  );
}
