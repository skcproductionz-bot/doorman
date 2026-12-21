"use client";
import dynamic from "next/dynamic";
const DesignApp = dynamic(() => import("@/design/runtime"), { ssr: false });
export default function Page() { return <DesignApp />; }
