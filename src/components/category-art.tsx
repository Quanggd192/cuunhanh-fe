import Image from "next/image";
import { lookOf } from "@/lib/categories";
import { cn } from "@/lib/utils";

interface Props {
  slug: string;
  /** Dùng ảnh minh hoạ của nghề thay cho biểu tượng. */
  photo?: boolean;
  className?: string;
  iconClassName?: string;
}

/** Hình của một nghề, chỉ để trang trí. Tên nghề luôn có dạng chữ ở bên cạnh. */
export function CategoryArt({ slug, photo, className, iconClassName }: Props) {
  const { icon: Icon, photo: src } = lookOf(slug);
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-notice text-primary",
        className,
      )}
    >
      {photo && src ? (
        <Image src={src} alt="" fill sizes="(min-width: 1024px) 40vw, 50vw" className="object-cover" />
      ) : (
        <Icon className={cn("size-7", iconClassName)} strokeWidth={1.75} />
      )}
    </span>
  );
}
