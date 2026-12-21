import type { ReactNode } from "react";
import "./globals.css";
import Shell from "@/components/Shell";
import { readProfile } from "@/lib/store";
export const dynamic = "force-dynamic";
export const metadata = { title: "Doorman" };
export default function Root({ children }: { children: ReactNode }) {
  return <html lang="en"><body><Shell name={readProfile().name} avatar={readProfile().avatar ?? ""}>{children}</Shell></body></html>;
}
