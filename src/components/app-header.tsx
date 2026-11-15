"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export type AppHeaderNavItem = {
  href: string;
  label: string;
};

type AppHeaderProps = {
  navItems: AppHeaderNavItem[];
  userLabel: string;
  userHint?: string;
  logoutAction: () => Promise<void>;
};

export function AppHeader({
  navItems,
  userLabel,
  userHint,
  logoutAction,
}: AppHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="border-b border-border bg-card shadow-elevation-1">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 md:px-8">
        <div className="flex min-w-0 items-center gap-6">
          <Link href="/" className="shrink-0">
            <div className="text-base font-bold text-secondary-foreground md:text-lg">
              CondoResolve
            </div>
            <div className="text-xs text-muted-foreground">
              Gestão Condominial
            </div>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-semibold transition-colors",
                    active
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <div className="text-right">
            <div className="text-sm font-semibold text-foreground">
              {userLabel}
            </div>
            {userHint ? (
              <div className="text-xs text-muted-foreground">{userHint}</div>
            ) : null}
          </div>
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              Sair
            </Button>
          </form>
        </div>

        <div className="md:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Abrir menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[280px]">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="mt-4 flex flex-col gap-4 px-4">
                <div>
                  <div className="text-sm font-semibold">{userLabel}</div>
                  {userHint ? (
                    <div className="text-xs text-muted-foreground">
                      {userHint}
                    </div>
                  ) : null}
                </div>
                <nav className="flex flex-col gap-1">
                  {navItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="rounded-md px-3 py-2 text-sm font-semibold hover:bg-muted"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <form action={logoutAction}>
                  <Button type="submit" variant="outline" className="w-full">
                    Sair
                  </Button>
                </form>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
