import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

interface PublicLayoutProps {
    children: ReactNode;
    variant?: 'landing' | 'auth';
}

export function PublicLayout({ children, variant = 'landing' }: PublicLayoutProps) {
    const location = useLocation();
    const isAuth = variant === 'auth';

    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
                <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link to="/" className="flex items-center gap-2 text-foreground">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                            <Zap className="h-4 w-4" />
                        </div>
                        <span className="text-base font-bold tracking-tight">Quizly</span>
                    </Link>

                    <div className="flex items-center gap-2">
                        <ThemeToggle />
                        {!isAuth && (
                            <nav className="flex items-center gap-1">
                                {location.pathname !== '/login' && (
                                    <Link
                                        to="/login"
                                        className={cn(
                                            'rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-150',
                                            'text-muted-foreground hover:text-foreground'
                                        )}
                                    >
                                        Log in
                                    </Link>
                                )}
                                {location.pathname !== '/register' && (
                                    <Link
                                        to="/register"
                                        className="rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity duration-150 hover:opacity-90"
                                    >
                                        Get Started
                                    </Link>
                                )}
                            </nav>
                        )}
                    </div>
                </div>
            </header>
            {children}
        </div>
    );
}
