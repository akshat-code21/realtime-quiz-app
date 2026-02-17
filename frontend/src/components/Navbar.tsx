import { Link, useLocation } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Zap, LayoutDashboard, Plus, LogIn } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/create', label: 'Create', icon: Plus },
    { path: '/join', label: 'Join', icon: LogIn },
];

export function Navbar() {
    const location = useLocation();

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
                <Link to="/" className="flex items-center gap-2 text-foreground">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                        <Zap className="h-4 w-4" />
                    </div>
                    <span className="text-base font-bold tracking-tight">Quizly</span>
                </Link>

                <nav className="hidden items-center gap-1 sm:flex">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={cn(
                                    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150',
                                    isActive
                                        ? 'bg-muted text-foreground'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                )}
                            >
                                <item.icon className="h-3.5 w-3.5" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <nav className="flex items-center gap-1 sm:hidden">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={cn(
                                        'flex h-9 w-9 items-center justify-center rounded-xl transition-colors duration-150',
                                        isActive
                                            ? 'bg-muted text-foreground'
                                            : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                                    )}
                                    aria-label={item.label}
                                >
                                    <item.icon className="h-4 w-4" />
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>
        </header>
    );
}
