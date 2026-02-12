import { Link, useLocation } from "react-router-dom";
import { ModeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/button";
import { Zap } from "lucide-react";

export function Navbar() {
  const location = useLocation();
  const isHost = location.pathname.includes("/host");

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
            <Zap className="h-6 w-6 text-primary" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            QuizPulse
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {/* Role Switcher for Demo */}
          <div className="hidden md:flex bg-secondary/50 p-1 rounded-lg">
            <Link to="/join">
              <Button 
                variant={!isHost ? "secondary" : "ghost"} 
                size="sm"
                className="rounded-md text-xs font-medium"
              >
                Participant
              </Button>
            </Link>
            <Link to="/host/dashboard">
              <Button 
                variant={isHost ? "secondary" : "ghost"} 
                size="sm"
                className="rounded-md text-xs font-medium"
              >
                Host
              </Button>
            </Link>
          </div>

          <div className="h-6 w-px bg-border/50 hidden md:block" />

          <ModeToggle />
          
          <Button className="rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
            {isHost ? "Create Quiz" : "Enter Code"}
          </Button>
        </div>
      </div>
    </nav>
  );
}
