import type { ReactNode } from "react";
import "./globals.css";
export const metadata = { title: "Doorman" };
export default function Root({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
