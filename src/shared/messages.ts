import type { ContentCategory, ImageLabel, Sensitivity } from "./types";

export type Request =
  | { type: "classify-image"; url: string; sensitivity: Sensitivity }
  | { type: "classify-text"; text: string }
  | { type: "block-page"; category: ContentCategory };

export type OffscreenRequest = { target: "offscreen" } & (
  | { type: "classify-image"; url: string; sensitivity: Sensitivity }
  | { type: "classify-text"; text: string }
);

export interface ImageResponse { label: ImageLabel }

export interface TextResponse { result: { label: ContentCategory | "safe"; score: number } | null }