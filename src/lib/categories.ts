import { Bike, Car, Droplets, KeyRound, type LucideIcon, Snowflake, Warehouse, Waves, Wrench, Zap } from "lucide-react";

/** Màu của từng biển hiệu: nền, chữ, viền kẻ bên trong. */
export interface SignStyle {
  bg: string;
  ink: string;
  line: string;
  icon: LucideIcon;
}

const YELLOW = "#ffd21f";
const RED = "#c8102e";
const BLUE = "#17379b";
const GREEN = "#0b6b43";
const WHITE = "#ffffff";

const SIGNS: Record<string, SignStyle> = {
  "va-xe": { bg: YELLOW, ink: RED, line: RED, icon: Bike },
  "sua-khoa": { bg: RED, ink: WHITE, line: YELLOW, icon: KeyRound },
  "thong-cong": { bg: WHITE, ink: BLUE, line: RED, icon: Waves },
  "sua-dien": { bg: GREEN, ink: YELLOW, line: WHITE, icon: Zap },
  "sua-nuoc": { bg: "#bfe3f5", ink: BLUE, line: BLUE, icon: Droplets },
  "may-lanh": { bg: WHITE, ink: GREEN, line: GREEN, icon: Snowflake },
  "cuu-ho-o-to": { bg: "#101c4d", ink: YELLOW, line: YELLOW, icon: Car },
  "cua-cuon": { bg: YELLOW, ink: BLUE, line: BLUE, icon: Warehouse },
};

const FALLBACK: SignStyle = { bg: WHITE, ink: BLUE, line: BLUE, icon: Wrench };

export const signFor = (slug: string) => SIGNS[slug] ?? FALLBACK;
