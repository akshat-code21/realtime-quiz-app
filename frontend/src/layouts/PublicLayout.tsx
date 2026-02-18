import { Link, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Quiz02Icon, Sign } from "@hugeicons/core-free-icons";
import {
  AuthenticateWithRedirectCallback,
  SignedIn,
  SignedOut,
  SignInButton,
  SignOutButton,
  SignUpButton,
  UserButton,
} from "@clerk/clerk-react";
import { Button } from "@/components/ui/Button";

interface PublicLayoutProps {
  children: ReactNode;
  variant?: "landing" | "auth";
}

export function PublicLayout({
  children,
  variant = "landing",
}: PublicLayoutProps) {
  // const location = useLocation();
  const isAuth = variant === "auth";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-foreground">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <HugeiconsIcon
                icon={Quiz02Icon}
                size={20}
                color="currentColor"
                strokeWidth={1.5}
              />
            </div>
            <span className="font-display! text-base font-bold tracking-tight">
              Quizly
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {/*{!isAuth && (
                            <nav className="flex items-center gap-1">
                                {location.pathname !== '/login' && (
                                    <Link
                                        to="/login"
                                        className={cn(
                                            'font-display rounded-none px-4 py-2 text-sm font-medium transition-colors duration-150',
                                            'text-muted-foreground hover:text-foreground'
                                        )}
                                    >
                                        Log in
                                    </Link>
                                )}
                                {location.pathname !== '/register' && (
                                    <Link
                                        to="/register"
                                        className="font-display rounded-none bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity duration-150 hover:opacity-90"
                                    >
                                        Get Started
                                    </Link>
                                )}
                            </nav>
                        )}*/}
            <SignedOut>
              <Link
                to="/login"
                className={cn(
                  "font-display rounded-none px-4 py-2 text-sm font-medium transition-colors duration-150",
                  "text-muted-foreground hover:text-foreground",
                )}
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="font-display rounded-none bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity duration-150 hover:opacity-90"
              >
                Get Started
              </Link>
            </SignedOut>
            <SignedIn>
              <SignOutButton>
                <Button variant="primary">Sign Out</Button>
              </SignOutButton>
            </SignedIn>
            <ThemeToggle />
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
