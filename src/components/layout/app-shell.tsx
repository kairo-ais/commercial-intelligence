"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Archive,
  Boxes,
  ChartNoAxesCombined,
  CircleGauge,
  FileSearch,
  FlaskConical,
  Lightbulb,
  Menu,
  MessageSquareQuote,
  Newspaper,
  Search,
  Settings2,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const navigation = [
  { href: "/", label: "总览", icon: CircleGauge },
  { href: "/quotes", label: "用户原话", icon: MessageSquareQuote },
  { href: "/products", label: "产品数据库", icon: Boxes },
  { href: "/competitors", label: "竞品数据库", icon: ChartNoAxesCombined },
  { href: "/contents", label: "内容数据库", icon: Newspaper },
  { href: "/kols", label: "KOL 数据库", icon: Users },
  { href: "/risks", label: "平台与风险", icon: ShieldAlert },
  { href: "/hypotheses", label: "假设验证", icon: FlaskConical },
  { href: "/opportunities", label: "机会库", icon: Lightbulb },
  { href: "/reports/weekly", label: "情报周报", icon: FileSearch },
  { href: "/settings/tags", label: "标签管理", icon: Archive },
  { href: "/settings/data", label: "数据管理", icon: Settings2 },
];

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
        <div className="flex size-8 items-center justify-center rounded-md bg-teal-500 text-white">
          <Sparkles className="size-4" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-white">商业情报研判台</div>
          <div className="truncate text-[11px] text-zinc-400">LOCAL INTELLIGENCE V1</div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navigation.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex h-9 items-center gap-3 rounded-md px-3 text-sm transition-colors",
                active
                  ? "bg-sidebar-accent font-medium text-white"
                  : "text-zinc-400 hover:bg-sidebar-accent/70 hover:text-white",
              )}
            >
              <Icon className={cn("size-4", active && "text-teal-400")} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-sidebar-border p-4 text-[11px] leading-5 text-zinc-500">
        数据仅保存在本机 SQLite
        <br />
        当前项目：Gender Expression
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
        <Sidebar />
      </aside>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center border-b bg-white/95 px-4 backdrop-blur-sm md:px-6">
          <Sheet>
            <SheetTrigger render={<Button variant="ghost" size="icon" className="mr-2 lg:hidden" />}>
              <Menu className="size-5" />
              <span className="sr-only">打开导航</span>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 border-0 p-0">
              <SheetTitle className="sr-only">导航</SheetTitle>
              <Sidebar />
            </SheetContent>
          </Sheet>
          <form action="/search" className="relative w-full max-w-xl">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              aria-label="全局搜索"
              placeholder="搜索原话、产品、品牌、假设、机会、内容、KOL 或标签"
              className="h-9 w-full rounded-md border bg-zinc-50 pl-9 pr-3 text-sm outline-none focus:border-teal-600 focus:bg-white"
            />
          </form>
          <div className="ml-auto hidden items-center gap-2 pl-4 sm:flex">
            <span className="size-2 rounded-full bg-emerald-500" />
            <span className="text-xs text-muted-foreground">本地数据库已连接</span>
          </div>
        </header>
        <main className="min-h-[calc(100vh-3.5rem)] p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
