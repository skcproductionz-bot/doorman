// Core data shapes for the Doorman MVP: one song in, a confirmed reading, then a plan.
export type TranscriptLine = { startSec: number; text: string };

export type SongAnalysis = {
  durationSec: number;
  tempoBpm: number | null;
  sections: { name: string; startSec: number; endSec: number }[];
  lyrics: TranscriptLine[];
};

// Meaning is an informed guess. The user confirms or corrects it before any plan exists.
export type MeaningGuess = {
  summary: string;
  themes: string[];
  basedOn: string[]; // quotes or moments from the song that support the guess
  status: "unconfirmed" | "confirmed" | "corrected";
  userCorrection?: string;
};

export type Vision = {
  pace: string; transitions: string; mood: string; palette: string;
  aiAmount: "none" | "little" | "some" | "a-lot";
  footageSource: "own" | "shoot-guide" | "ai";
};

export type ReleaseKind = "single" | "ep" | "album" | "short-film" | "feature" | "web-series" | "documentary";
