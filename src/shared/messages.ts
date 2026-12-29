import type { ContentCategory, ImageLabel, Sensitivity } from "./types";

export type StatKind = "ads" | "popups" | "pages";

export type Request =
  | { type: "classify-image"; url: string; sensitivity: Sensitivity }
  | { type: "classify-text"; text: string }
  | { type: "block-page"; category: ContentCategory }
  | { type: "stats-hit"; kind: StatKind; count: number }
  | { type: "get-tab-stats"; tabId: number };

export type OffscreenRequest = { target: "offscreen" } & (
  | { type: "classify-image"; url: string; sensitivity: Sensitivity }
  | { type: "classify-text"; text: string }
);

export interface ImageResponse { label: ImageLabel }

export interface TextResponse { result: { label: ContentCategory | "safe"; score: number } | null }

export interface TabStatsResponse { count: number }
