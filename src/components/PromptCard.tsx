"use client";
import { useState } from "react";
const PROMPTS = ["Film the place where the song was written, with no music.", "Post the first lyric you ever wrote for this song.", "Show the messiest version of your studio.", "Ask your audience which line is their favorite."];
export default function PromptCard() {
  const [i, setI] = useState(() => new Date().getDate() % PROMPTS.length);
  return (<div className="card" style={{ ["--h" as string]: "#6aa8ff" }}>
    <h2 style={{ margin: "0 0 4px", fontFamily: "Syne,sans-serif", fontSize: 20 }}>Prompt of the day</h2>
    <div style={{ fontSize: 17, fontFamily: "Syne,sans-serif", margin: "8px 0" }}>{PROMPTS[i]}</div>
    <button className="sec" onClick={() => setI((i + 1) % PROMPTS.length)} style={{ minHeight: 34 }}>Another one</button></div>);
}
