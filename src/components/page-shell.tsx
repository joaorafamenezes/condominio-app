import { cn } from "@/lib/utils";

type PageShellProps = {
  children: React.ReactNode;
  className?: string;
};

export function PageShell({ children, className }: PageShellProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1280px] px-4 py-6 md:px-8 md:py-8",
        className
      )}
    >
      {children}
    </div>
  );
}
