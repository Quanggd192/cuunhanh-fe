"use client";
import {
  Bell,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Flag,
  Heart,
  House,
  LayoutGrid,
  LogOut,
  type LucideIcon,
  MessageCircle,
  UserCheck,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import { useSignOut } from "@/features/auth/queries";
import { useCategories } from "@/features/catalog/queries";
import { useConversations } from "@/features/chat/queries";
import { errorMessage } from "@/lib/api-client";
import { lookOf } from "@/lib/categories";
import { useLocation } from "@/lib/location";
import { homeFor, useSession } from "@/lib/session";
import type { User } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { PlaceField } from "./place-field";
import { Button } from "./ui/button";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "./ui/menu";

function useUnread() {
  const { data } = useConversations();
  return data?.reduce((sum, c) => sum + c.unread, 0) ?? 0;
}

export function UnreadBadge() {
  const n = useUnread();
  return n ? (
    <span className="rounded-full bg-urgent px-1.5 py-0.5 text-xs leading-none font-bold text-white">
      {n}
      <span className="sr-only"> tin chưa đọc</span>
    </span>
  ) : null;
}

const navItem = (active: boolean) =>
  cn(
    "relative flex h-16 items-center gap-2 px-3 font-medium whitespace-nowrap hover:text-primary [&_svg]:size-5",
    active && "font-semibold text-primary after:absolute after:inset-x-3 after:bottom-0 after:h-0.75 after:bg-primary",
  );

function NavLink({ href, icon: Icon, children }: { href: string; icon: LucideIcon; children: string }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={navItem(active)}>
      <Icon aria-hidden /> {children}
    </Link>
  );
}

function CategoryMenu() {
  const { data } = useCategories();
  const pathname = usePathname();
  return (
    <Menu modal={false}>
      <MenuTrigger className={navItem(pathname.startsWith("/danh-muc"))}>
        <LayoutGrid aria-hidden /> Danh mục <ChevronDown aria-hidden className="!size-4" />
      </MenuTrigger>
      <MenuContent align="start" className="grid w-md grid-cols-2">
        {data?.map((c) => {
          const { icon: Icon } = lookOf(c.slug);
          return (
            <MenuItem key={c.slug} asChild>
              <Link href={`/danh-muc/${c.slug}`}>
                <Icon className="text-primary" aria-hidden /> {c.name}
              </Link>
            </MenuItem>
          );
        })}
      </MenuContent>
    </Menu>
  );
}

function AccountMenu({ user }: { user: User }) {
  const router = useRouter();
  const signOut = useSignOut();
  const items: [string, string, LucideIcon][] =
    user.role === "admin"
      ? []
      : [
          ...(user.role === "provider"
            ? [["/tho/bang-dieu-khien", "Khu vực thợ", Wrench] as [string, string, LucideIcon]]
            : []),
          ["/yeu-cau", "Yêu cầu của tôi", ClipboardList],
          ["/tin-nhan", "Tin nhắn", MessageCircle],
          ["/da-luu", "Dịch vụ đã lưu", Heart],
        ];
  return (
    <Menu modal={false}>
      <MenuTrigger aria-label={`Tài khoản ${user.name}`} className="flex items-center gap-1.5 rounded-full">
        <span className="flex size-10 items-center justify-center rounded-full bg-foreground font-semibold text-white">
          {user.name.trim().split(/\s+/).at(-1)?.[0]?.toUpperCase()}
        </span>
        <ChevronDown aria-hidden className="size-4" />
      </MenuTrigger>
      <MenuContent align="end">
        <p className="px-3 pt-1 pb-2 font-semibold">{user.name}</p>
        {items.map(([href, label, Icon]) => (
          <MenuItem key={href} asChild>
            <Link href={href}>
              <Icon aria-hidden /> {label}
            </Link>
          </MenuItem>
        ))}
        <MenuItem
          disabled={signOut.isPending}
          onSelect={() =>
            void signOut
              .mutateAsync()
              .then(() => router.push("/"))
              .catch((e) => toast.error(errorMessage(e)))
          }
        >
          <LogOut aria-hidden /> Đăng xuất
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}

function MessageBell() {
  const n = useUnread();
  return (
    <Link
      href="/tin-nhan"
      aria-label={n ? `Tin nhắn, ${n} tin chưa đọc` : "Tin nhắn"}
      className="relative flex size-11 items-center justify-center rounded-full hover:bg-mist"
    >
      <Bell aria-hidden className="size-6" />
      {n > 0 && (
        <span
          aria-hidden
          className="absolute top-1 right-1 min-w-5 rounded-full bg-primary px-1 text-center text-xs leading-5 font-bold text-white"
        >
          {n}
        </span>
      )}
    </Link>
  );
}

export function SiteHeader() {
  const { status, user } = useSession();
  const { place, setPlace } = useLocation();
  const pathname = usePathname();
  const admin = user?.role === "admin";

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="page flex h-16 items-center gap-3">
        <Link href={user ? homeFor(user) : "/"} aria-label="CứuNhanh, trang chủ" className="flex rounded-lg">
          <Logo />
        </Link>
        <nav aria-label="Chính" className="mx-auto hidden items-center gap-2 lg:flex xl:gap-5">
          {admin ? (
            <>
              <NavLink href="/admin/tho-cho-duyet" icon={UserCheck}>
                Thợ chờ duyệt
              </NavLink>
              <NavLink href="/admin/bao-cao" icon={Flag}>
                Báo cáo
              </NavLink>
            </>
          ) : (
            <>
              <NavLink href="/" icon={House}>
                Trang chủ
              </NavLink>
              <CategoryMenu />
              {user?.role === "provider" && (
                <NavLink href="/tho/bang-dieu-khien" icon={Wrench}>
                  Khu vực thợ
                </NavLink>
              )}
              <NavLink href="/ve-chung-toi" icon={Users}>
                Về chúng tôi
              </NavLink>
              <NavLink href="/ho-tro" icon={CircleHelp}>
                Hỗ trợ
              </NavLink>
            </>
          )}
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-2 lg:ml-0">
          {/* Trang tìm kiếm có ô vị trí riêng, gắn với đường dẫn */}
          {!admin && pathname !== "/tim-kiem" && (
            <PlaceField
              value={place}
              onChange={setPlace}
              className="h-11 w-auto min-w-11 max-w-52 justify-center gap-1.5 border-0 px-2 font-medium max-sm:[&>span]:sr-only"
            />
          )}
          {user ? (
            <>
              {!admin && <MessageBell />}
              <AccountMenu user={user} />
            </>
          ) : (
            status === "guest" && (
              <Button asChild className="px-3.5 whitespace-nowrap">
                <Link href="/dang-nhap">Đăng nhập</Link>
              </Button>
            )
          )}
        </div>
      </div>
    </header>
  );
}
