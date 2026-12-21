import { readProfile, writeProfile } from "@/lib/store";
export const runtime = "nodejs";
export async function GET() { return Response.json(readProfile()); }
export async function PUT(req: Request) {
  const b = await req.json();
  const clean = (v: unknown, n: number) => String(v ?? "").slice(0, n);
  const av = typeof b.avatar === "string" && b.avatar.startsWith("data:image/") && b.avatar.length < 400000 ? b.avatar : "";
  writeProfile({ avatar: av, name: clean(b.name, 80), bio: clean(b.bio, 500), city: clean(b.city, 80),
    roles: Array.isArray(b.roles) ? b.roles.slice(0, 8).map((r: unknown) => clean(r, 30)) : [],
    links: Object.fromEntries(Object.entries(b.links ?? {}).slice(0, 8).map(([k, v]) => [clean(k, 20), clean(v, 200)])) });
  return Response.json({ ok: true, profile: readProfile() });
}
