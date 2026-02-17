import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/context/AuthContext';
import { Zap, LayoutDashboard, Plus, LogIn, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState, useRef, useEffect, type ReactNode } from 'react';

const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/create', label: 'Create', icon: Plus },
    { path: '/join', label: 'Join', icon: LogIn },
];

interface AppLayoutProps {
    children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    function handleLogout() {
        logout();
        navigate('/');
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
                <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
                    <Link to="/dashboard" className="flex items-center gap-2 text-foreground">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                            <Zap className="h-4 w-4" />
                        </div>
                        <span className="text-base font-bold tracking-tight">Quizly</span>
                    </Link>

                    <nav className="hidden items-center gap-1 sm:flex">
                        {navItems.map((item) => {
                            const isActive =
                                location.pathname === item.path ||
                                (item.path === '/dashboard' && location.pathname === '/dashboard');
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

                        {/* Mobile nav */}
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

                        {/* User menu */}
                        <div className="relative" ref={menuRef}>
                            <button
                                onClick={() => setMenuOpen((v) => !v)}
                                className="flex items-center gap-2 rounded-xl px-2 py-1 transition-colors duration-150 hover:bg-muted cursor-pointer"
                            >
                                <Avatar name={user?.name ?? 'User'} size="sm" />
                                <span className="hidden text-sm font-medium text-foreground sm:inline">
                                    {user?.name}
                                </span>
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 top-full mt-1.5 w-56 rounded-2xl border border-border bg-card p-1.5 shadow-lg">
                                    <div className="border-b border-border px-3 py-2.5 mb-1">
                                        <p className="text-sm font-medium text-foreground">{user?.name}</p>
                                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                                    </div>
                                    <button
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 cursor-pointer"
                                    >
                                        <LogOut className="h-3.5 w-3.5" />
                                        Log out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</main>
        </div>
    );
}
