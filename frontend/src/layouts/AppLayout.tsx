import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { LayoutDashboard, Plus, LogIn } from "lucide-react";
import { cn } from "@/lib/utils";
import { type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Quiz02Icon } from "@hugeicons/core-free-icons";
import { UserButton } from "@clerk/clerk-react";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/create", label: "Create", icon: Plus },
  { path: "/join", label: "Join", icon: LogIn },
];

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="glass sticky top-0 z-50 border-b border-border/40">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link
            to="/dashboard"
            className="group flex items-center gap-2.5 text-foreground"
          >
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 group-hover:scale-110">
              <HugeiconsIcon
                icon={Quiz02Icon}
                size={16}
                color="currentColor"
                strokeWidth={1.5}
              />
            </div>
            <span className="font-display text-lg font-bold tracking-tight">
              Quizly
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            {navItems.map((item) => {
              const isActive =
                location.pathname === item.path ||
                (item.path === "/dashboard" &&
                  location.pathname === "/dashboard");
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-muted text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            {/* Mobile nav */}
            <nav className="flex items-center gap-1 sm:hidden">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-200",
                      isActive
                        ? "bg-muted text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50",
                    )}
                    aria-label={item.label}
                  >
                    <item.icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </nav>

            {/* User menu */}
            <div className="relative">
              <button className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 transition-all duration-200 hover:bg-muted/60 cursor-pointer">
                <UserButton />
              </button>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-10 lg:px-8">
        <div className="animate-fade-in-up">{children}</div>
      </main>
    </div>
  );
}
