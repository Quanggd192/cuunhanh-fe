import { Bike, Car, Droplets, KeyRound, type LucideIcon, Snowflake, Warehouse, Waves, Wrench, Zap } from "lucide-react";

/** Nhận diện của một nghề: biểu tượng, dòng phụ và ảnh trong public/images/nghe. */
export interface CategoryLook {
  icon: LucideIcon;
  sub: string;
  photo?: string;
  /** Từ khoá để ô tìm kiếm hiểu cách nói thường ngày. Viết không dấu. */
  words: string[];
}

const look = (slug: string, icon: LucideIcon, sub: string, words: string[]): [string, CategoryLook] => [
  slug,
  { icon, sub, words, photo: `/images/nghe/${slug}.webp` },
];

const LOOKS = new Map([
  look("va-xe", Bike, "& Cứu hộ xe máy", ["va xe", "xe may", "lop", "xep", "thung xam", "thung sam", "can dinh"]),
  look("sua-khoa", KeyRound, "& Mở khoá", ["khoa", "chia", "ket sat", "o khoa"]),
  look("thong-cong", Waves, "& Bồn cầu", ["cong", "nghet", "tac", "bon cau", "ham cau", "toilet"]),
  look("sua-dien", Zap, "& Chập điện", ["sua dien", "dien", "chap", "o cam", "aptomat", "cau dao", "bong den"]),
  look("sua-nuoc", Droplets, "& Ống vỡ", ["nuoc", "ong", "ro ri", "voi", "may bom"]),
  look("may-lanh", Snowflake, "& Điều hoà", ["may lanh", "dieu hoa", "gas"]),
  look("cuu-ho-o-to", Car, "& Kích bình", ["o to", "oto", "xe hoi", "kich binh", "ac quy", "keo xe"]),
  look("cua-cuon", Warehouse, "& Mô tơ cửa", ["cua cuon", "mo to", "lo xo"]),
]);

const FALLBACK: CategoryLook = { icon: Wrench, sub: "", words: [] };

export const lookOf = (slug: string) => LOOKS.get(slug) ?? FALLBACK;

const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Đoán nghề từ câu người dùng gõ, có dấu hay không dấu đều được. Ưu tiên từ khoá dài nhất. */
export function guessCategory(text: string, categories: { slug: string; name: string }[]) {
  // "Sửa điện thoại" không phải là sửa điện
  const query = ` ${plain(text).replace(/\bdien thoai\b/g, "")} `;
  let best: { slug: string; length: number } | undefined;
  for (const { slug, name } of categories) {
    for (const word of [plain(name), ...lookOf(slug).words]) {
      if (query.includes(` ${word} `) && word.length > (best?.length ?? 0)) best = { slug, length: word.length };
    }
  }
  return best?.slug;
}
