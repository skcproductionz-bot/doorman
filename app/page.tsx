"use client";
import dynamic from "next/dynamic";
import extend from "@/design/real";
const DesignApp = dynamic(() => import("@/design/runtime"), { ssr: false });
export default function Page() { return <DesignApp extend={extend} />; }
