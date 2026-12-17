import { Barlow, Barlow_Semi_Condensed } from "next/font/google";

export const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-barlow",
  display: "swap",
});

export const barlowSemi = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: "600",
  variable: "--font-barlow-semi",
  display: "swap",
});
