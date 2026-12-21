// Seven formats, each with its own color, page-wipe motif and celebration. From the Doorman design.
export const FORMATS = [
  { label: "Single", wipe: "m_single", cel: "c_single", hue: "#ff453a", title: "IT'S OUT!", sub: "Go tell the world." },
  { label: "EP", wipe: "m_ep", cel: "c_ep", hue: "#ff8a3d", title: "THE EP IS OUT!", sub: "Every track earned it." },
  { label: "Album", wipe: "m_album", cel: "c_album", hue: "#ff5ea8", title: "THE ALBUM IS OUT!", sub: "A whole world, finished." },
  { label: "Short film", wipe: "m_short", cel: "c_short", hue: "#ffb454", title: "THAT'S A WRAP!", sub: "Picture locked." },
  { label: "Feature", wipe: "m_feature", cel: "c_feature", hue: "#f5c242", title: "ROLL CREDITS!", sub: "A feature, start to finish." },
  { label: "Web series", wipe: "m_series", cel: "c_series", hue: "#4ad6ff", title: "SEASON 1 IS GO!", sub: "Episode one awaits." },
  { label: "Documentary", wipe: "m_doc", cel: "c_doc", hue: "#7dffb0", title: "THE TRUTH IS OUT!", sub: "Now people can see it." },
] as const;
export const fmt = (label?: string) => FORMATS.find((f) => f.label === label) ?? FORMATS[0];
