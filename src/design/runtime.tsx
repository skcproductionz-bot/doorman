"use client";
// A small React renderer for the Doorman design file's template language:
// <sc-if value>, <sc-for list as>, {{path}} holes, onClick/onInput/onError handlers.
import React, { useEffect, useMemo, useReducer, useRef } from "react";
import template from "./template.html";
import makeComponent from "./logic";

type Scope = Record<string, unknown>[];
const BOOL = new Set(["disabled", "hidden", "checked", "selected", "required", "multiple", "readonly", "autofocus", "controls", "playsinline", "loop", "muted"]);
const RENAME: Record<string, string> = { class: "className", for: "htmlFor", tabindex: "tabIndex", maxlength: "maxLength", readonly: "readOnly", autocomplete: "autoComplete", autofocus: "autoFocus", colspan: "colSpan", rowspan: "rowSpan", viewbox: "viewBox", playsinline: "playsInline" };
const EVENTS: Record<string, string> = { onclick: "onClick", oninput: "onInput", onerror: "onError" };
const SVG = new Set(["svg", "circle", "path", "g", "line", "rect", "text", "defs", "linearGradient", "stop", "polygon", "polyline", "ellipse"]);
const VOID = new Set(["input", "br", "img", "hr", "meta", "link"]);
const HOLE = /\{\{\s*([\w.]+)\s*\}\}/g;
const WHOLE = /^\s*\{\{\s*([\w.]+)\s*\}\}\s*$/;

function lookup(path: string, scope: Scope): unknown {
  const parts = path.split(".");
  let cur: unknown; let found = false;
  for (let i = scope.length - 1; i >= 0; i--) if (parts[0] in scope[i]) { cur = scope[i][parts[0]]; found = true; break; }
  if (!found) return undefined;
  for (let i = 1; i < parts.length; i++) { if (cur == null) return undefined; cur = (cur as Record<string, unknown>)[parts[i]]; }
  return cur;
}
const interp = (s: string, scope: Scope) => s.replace(HOLE, (_, p) => { const v = lookup(p, scope); return v == null || v === false ? "" : String(v); });

function parseStyle(css: string): React.CSSProperties {
  const out: Record<string, string> = {}; let depth = 0, quote = "", cur = ""; const parts: string[] = [];
  for (const ch of css) {
    if (quote) { cur += ch; if (ch === quote) quote = ""; continue; }
    if (ch === '"' || ch === "'") { quote = ch; cur += ch; continue; }
    if (ch === "(") depth++; if (ch === ")") depth--;
    if (ch === ";" && depth === 0) { parts.push(cur); cur = ""; } else cur += ch;
  }
  parts.push(cur);
  for (const d of parts) {
    const i = d.indexOf(":"); if (i < 0) continue;
    const k = d.slice(0, i).trim(), v = d.slice(i + 1).trim(); if (!k) continue;
    const key = k.startsWith("--") ? k : k.replace(/^-ms-/, "ms-").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[key] = v;
  }
  return out as React.CSSProperties;
}

function render(node: Node, scope: Scope, key: string): React.ReactNode {
  if (node.nodeType === 3) { const t = node.textContent ?? ""; return t.includes("{{") ? interp(t, scope) : t; }
  if (node.nodeType !== 1) return null;
  const el = node as Element; const tag = el.tagName.toLowerCase();
  const kids = (sc: Scope) => Array.from(el.childNodes).map((c, i) => render(c, sc, key + "." + i));
  if (tag === "sc-if") {
    const v = el.getAttribute("value") ?? ""; const m = WHOLE.exec(v);
    return (m ? lookup(m[1], scope) : v) ? <React.Fragment key={key}>{kids(scope)}</React.Fragment> : null;
  }
  if (tag === "sc-for") {
    const m = WHOLE.exec(el.getAttribute("list") ?? ""); const as = el.getAttribute("as") ?? "item";
    const list = (m ? lookup(m[1], scope) : []) as unknown[];
    return <React.Fragment key={key}>{(Array.isArray(list) ? list : []).map((item, i) => <React.Fragment key={i}>{Array.from(el.childNodes).map((c, j) => render(c, [...scope, { [as]: item }], key + "." + i + "." + j))}</React.Fragment>)}</React.Fragment>;
  }
  if (tag === "helmet") return null;
  const props: Record<string, unknown> = { key };
  const inSvg = SVG.has(el.tagName) || SVG.has(tag);
  for (const a of Array.from(el.attributes)) {
    const name = a.name; if (name.startsWith("hint-") || name.startsWith("data-dc")) continue;
    const raw = a.value; const m = WHOLE.exec(raw);
    if (name in EVENTS) {
      const fn = m ? lookup(m[1], scope) : undefined;
      if (typeof fn === "function") props[EVENTS[name]] = (e: unknown) => (fn as (e: unknown) => void)(e);
      continue;
    }
    if (name === "style") { props.style = parseStyle(interp(raw, scope)); continue; }
    let val: unknown = m ? lookup(m[1], scope) : raw.includes("{{") ? interp(raw, scope) : raw;
    if (BOOL.has(name)) { if (val && val !== "false") props[RENAME[name] ?? name] = true; continue; }
    if (name.startsWith("aria-")) { if (typeof val === "boolean") val = String(val); if (val == null || val === "" ) continue; props[name] = val; continue; }
    if (val === false || val == null) continue;
    if (val === true) val = "true";
    const pn = RENAME[name] ?? (inSvg && name.includes("-") && !name.startsWith("data-") ? name.replace(/-([a-z])/g, (_, c) => c.toUpperCase()) : name);
    props[pn] = val;
  }
  if (tag === "textarea" && !("value" in props)) { props.value = interp(el.textContent ?? "", scope); }
  if ((tag === "input" || tag === "textarea") && "value" in props && !props.onChange) props.onChange = () => {};
  if (tag === "textarea") return React.createElement(tag, props);
  if (VOID.has(tag)) return React.createElement(tag, props);
  return React.createElement(tag, props, ...kids(scope));
}

class Base {
  props: Record<string, unknown>; state: Record<string, any> = {}; _n: (() => void) | null = null;
  constructor(props: Record<string, unknown>) { this.props = props; }
  setState(p: Record<string, any> | ((s: any) => Record<string, any>)) { this.state = { ...this.state, ...(typeof p === "function" ? p(this.state) : p) }; this._n?.(); }
  renderVals(): Record<string, unknown> { return {}; }
}

export default function DesignApp({ extend }: { extend?: (C: any) => any }) {
  const [, bump] = useReducer((x: number) => x + 1, 0);
  const inst = useRef<any>(null);
  if (!inst.current) { const C = makeComponent(Base); const D = extend ? extend(C) : C; inst.current = new D({ accent: "#ff453a" }); }
  useEffect(() => { inst.current._n = bump; bump(); return () => { inst.current._n = null; }; }, []);
  const root = useMemo(() => { const d = new DOMParser().parseFromString("<body>" + template + "</body>", "text/html"); return Array.from(d.body.childNodes); }, []);
  const vals = inst.current.renderVals();
  return <>{root.map((n, i) => render(n, [vals], "r" + i))}</>;
}
