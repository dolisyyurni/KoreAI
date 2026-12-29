export type Category = "porn" | "gambling" | "ads";
export type ContentCategory = "porn" | "gambling";
export type Sensitivity = "low" | "normal" | "strict";

export interface Settings {
  enabled: boolean;
  categories: Record<Category, boolean>;
  imageAI: boolean;
  textAI: boolean;
  sensitivity: Sensitivity;
  allowlist: string[];
  pin: { salt: string; hash: string } | null;
}

export interface Stats {
  adsBlocked: number;
  popupsBlocked: number;
  pagesBlocked: number;
}

export interface PageSignals {
  url: string;
  title: string;
  description: string;
  headings: string;
  linkText: string;
  body: string;
}

export interface Verdict {
  action: "allow" | "review" | "block";
  category: ContentCategory | null;
  score: number;
}

export type ImageLabel = "safe" | "unsafe" | "unknown";
