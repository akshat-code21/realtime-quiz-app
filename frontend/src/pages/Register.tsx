import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAuth } from '@/context/AuthContext';
import { HugeiconsIcon } from '@hugeicons/react';
import { Quiz02Icon } from '@hugeicons/core-free-icons';

export function Register() {
    const navigate = useNavigate();
    const { register, isLoading } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError('');

        if (!name.trim()) {
            setError('Name is required');
            return;
        }
        if (!email.trim()) {
            setError('Email is required');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setError('Enter a valid email address');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        try {
            await register(name.trim(), email, password);
            navigate('/dashboard', { replace: true });
        } catch {
            setError('Something went wrong. Please try again.');
        }
    }

    return (
        <PublicLayout variant="auth">
            <div className="font-display flex min-h-[calc(100vh-3.5rem)] items-center justify-center px-4 py-12">
                <div className="w-full max-w-sm">
                    <div className="mb-8 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                            <HugeiconsIcon
                                icon={Quiz02Icon}
                                size={24}
                                color="currentColor"
                                strokeWidth={1.5}
                            />
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-foreground">
                            Create your account
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Start hosting interactive quizzes in seconds
                        </p>
                    </div>

                    <div className="border border-border bg-card p-6">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Input
                                label="Full Name"
                                type="text"
                                placeholder="Jane Doe"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    setError('');
                                }}
                                autoComplete="name"
                                autoFocus
                            />
                            <Input
                                label="Email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setError('');
                                }}
                                autoComplete="email"
                            />
                            <Input
                                label="Password"
                                type="password"
                                placeholder="At least 6 characters"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setError('');
                                }}
                                autoComplete="new-password"
                            />
                            <Input
                                label="Confirm Password"
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => {
                                    setConfirmPassword(e.target.value);
                                    setError('');
                                }}
                                autoComplete="new-password"
                            />

                            {error && (
                                <p className="text-sm text-destructive">{error}</p>
                            )}

                            <Button
                                type="submit"
                                size="lg"
                                isLoading={isLoading}
                                className="w-full"
                            >
                                Create Account
                            </Button>
                        </form>
                    </div>

                    <p className="mt-5 text-center text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link
                            to="/login"
                            className="font-medium text-primary transition-colors hover:text-primary/80"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </PublicLayout>
    );
}
