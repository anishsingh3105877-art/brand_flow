export interface ImageAsset {
  id: string;
  data: string; // Base64 string including mime type prefix
  mimeType: string;
  source: 'upload' | 'generated';
}

export enum GenerationStatus {
  IDLE = 'IDLE',
  PREPARING = 'PREPARING',
  GENERATING = 'GENERATING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR',
}

export interface GenerationConfig {
  promptModifier: string;
}

export type AspectRatio = '1:1' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';

export type ViewAngle =
  | 'Front'
  | 'Side'
  | 'Back'
  | 'Mood'
  | 'Push-Up Front'
  | 'Push-Up Side'
  | 'Push-Up Mood';
