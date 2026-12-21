import type { TranscriptLine } from "./types";

// Doorman runs its own open models through the Python worker (worker/songmap, worker/videomap).
// No paid speech-to-text service and no API keys. The app calls the worker and reads its JSON.
export interface SongWorker {
  analyze(audioPath: string): Promise<{ lyrics: TranscriptLine[]; songmapJson: string }>;
}

export interface VideoWorker {
  analyze(videoPath: string): Promise<{ videomapJson: string }>;
}

export interface MeaningProvider {
  name: string;
  // Must return an informed guess, never a claim of certainty about why the artist wrote the song.
  guessMeaning(lyrics: TranscriptLine[]): Promise<{ summary: string; themes: string[]; basedOn: string[] }>;
}
