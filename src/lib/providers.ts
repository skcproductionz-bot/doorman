import type { TranscriptLine } from "./types";

// Any speech-to-text service plugs in here. Keys come from server environment variables, never from the client.
export interface TranscriptionProvider {
  name: string;
  transcribe(audio: ArrayBuffer, mime: string): Promise<TranscriptLine[]>;
}

export interface MeaningProvider {
  name: string;
  // Must return an informed guess, never a claim of certainty about why the artist wrote the song.
  guessMeaning(lyrics: TranscriptLine[]): Promise<{ summary: string; themes: string[]; basedOn: string[] }>;
}
