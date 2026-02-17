import { Link } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import {
    Zap,
    Users,
    BarChart3,
    Clock,
    Shield,
    Layers,
    ArrowRight,
    CheckCircle2,
} from 'lucide-react';

const features = [
    {
        icon: Zap,
        title: 'Instant Setup',
        description: 'Create interactive quizzes in seconds. No sign-up friction, no complicated editors.',
    },
    {
        icon: Users,
        title: 'Real-time Participation',
        description: 'Participants join with a simple code. Watch responses flow in live as they answer.',
    },
    {
        icon: BarChart3,
        title: 'Rich Analytics',
        description: 'MCQ results, polls, and word clouds — all visualized with clear, actionable insights.',
    },
    {
        icon: Clock,
        title: 'Timed Questions',
        description: 'Configurable time limits per question keep the energy high and the audience engaged.',
    },
    {
        icon: Shield,
        title: 'Built for Scale',
        description: 'Engineered for large audiences. Fast, reliable, and responsive on every device.',
    },
    {
        icon: Layers,
        title: 'Multiple Question Types',
        description: 'MCQs, opinion polls, and open-ended word clouds — all in a single session.',
    },
];

const stats = [
    { value: '10k+', label: 'Quizzes Created' },
    { value: '250k+', label: 'Participants' },
    { value: '99.9%', label: 'Uptime' },
    { value: '<50ms', label: 'Response Time' },
];

export function Landing() {
    return (
        <PublicLayout>
            {/* Hero */}
            <section className="relative overflow-hidden">
                <div className="mx-auto max-w-6xl px-4 pb-20 pt-20 sm:px-6 sm:pt-28 lg:pt-36">
                    <div className="mx-auto max-w-3xl text-center">
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-4 py-1.5 text-xs font-medium text-muted-foreground">
                            <span className="relative flex h-1.5 w-1.5">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
                                <span className="inline-flex h-1.5 w-1.5 rounded-full bg-success" />
                            </span>
                            Now in public beta
                        </div>

                        <h1 className="mb-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                            Engage your audience
                            <br />
                            <span className="text-primary">in real time</span>
                        </h1>

                        <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                            Create interactive quizzes, polls, and word clouds. Share a code, get instant responses. The fastest way to turn passive audiences into active participants.
                        </p>

                        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <Link to="/register">
                                <Button size="lg" className="px-8">
                                    Start Hosting
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                            <Link to="/join">
                                <Button variant="secondary" size="lg" className="px-8">
                                    Join a Quiz
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Dashboard preview */}
                    <div className="mx-auto mt-16 max-w-4xl sm:mt-20">
                        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-black/10">
                            <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
                                <div className="h-2.5 w-2.5 rounded-full bg-destructive/40" />
                                <div className="h-2.5 w-2.5 rounded-full bg-warning/40" />
                                <div className="h-2.5 w-2.5 rounded-full bg-success/40" />
                                <span className="ml-3 text-xs text-muted-foreground/50">quizly.app/dashboard</span>
                            </div>
                            <div className="p-6 sm:p-8">
                                <div className="mb-6 flex items-center justify-between">
                                    <div>
                                        <div className="h-6 w-40 rounded-lg bg-muted" />
                                        <div className="mt-2 h-4 w-64 rounded-lg bg-muted/60" />
                                    </div>
                                    <div className="h-10 w-28 rounded-xl bg-primary/20" />
                                </div>
                                <div className="grid grid-cols-3 gap-3 mb-6">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="rounded-2xl border border-border bg-surface p-4 text-center">
                                            <div className="mx-auto mb-1.5 h-7 w-12 rounded-lg bg-muted" />
                                            <div className="mx-auto h-3 w-16 rounded bg-muted/60" />
                                        </div>
                                    ))}
                                </div>
                                <div className="space-y-3">
                                    {[1, 2, 3].map((i) => (
                                        <div
                                            key={i}
                                            className="flex items-center justify-between rounded-2xl border border-border bg-surface p-4"
                                        >
                                            <div className="space-y-2">
                                                <div className="h-4 rounded bg-muted" style={{ width: `${180 - i * 30}px` }} />
                                                <div className="h-3 rounded bg-muted/50" style={{ width: `${280 - i * 40}px` }} />
                                            </div>
                                            <div className="h-8 w-20 rounded-lg bg-muted" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="border-y border-border bg-muted/30">
                <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px sm:grid-cols-4">
                    {stats.map((stat) => (
                        <div key={stat.label} className="px-4 py-8 text-center sm:py-10">
                            <p className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                {stat.value}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section className="py-20 sm:py-28">
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="mx-auto mb-14 max-w-2xl text-center">
                        <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                            Everything you need to engage
                        </h2>
                        <p className="text-base text-muted-foreground">
                            A complete toolkit for live interactive sessions — no complexity, no compromises.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature) => (
                            <div
                                key={feature.title}
                                className="group rounded-2xl border border-border bg-card p-6 transition-all duration-200 hover:border-primary/20 hover:shadow-sm"
                            >
                                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary/15">
                                    <feature.icon className="h-5 w-5" />
                                </div>
                                <h3 className="mb-1.5 text-sm font-semibold text-foreground">
                                    {feature.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-muted-foreground">
                                    {feature.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="border-t border-border bg-muted/20 py-20 sm:py-28">
                <div className="mx-auto max-w-6xl px-4 sm:px-6">
                    <div className="mx-auto max-w-2xl text-center">
                        <h2 className="mb-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                            Ready to transform your sessions?
                        </h2>
                        <p className="mb-8 text-base text-muted-foreground">
                            Join thousands of educators, trainers, and speakers already using Quizly to create unforgettable interactive experiences.
                        </p>
                        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <Link to="/register">
                                <Button size="lg" className="px-8">
                                    Get Started Free
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        </div>
                        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                            <span className="inline-flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3 text-success" />
                                Free to start
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3 text-success" />
                                No credit card required
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3 text-success" />
                                Unlimited participants
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border py-10">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <div className="flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground">
                            <Zap className="h-3 w-3" />
                        </div>
                        <span className="text-sm font-semibold text-foreground">Quizly</span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                        &copy; {new Date().getFullYear()} Quizly. All rights reserved.
                    </p>
                    <div className="flex gap-4 text-xs text-muted-foreground">
                        <button className="cursor-pointer transition-colors hover:text-foreground">Privacy</button>
                        <button className="cursor-pointer transition-colors hover:text-foreground">Terms</button>
                        <button className="cursor-pointer transition-colors hover:text-foreground">Contact</button>
                    </div>
                </div>
            </footer>
        </PublicLayout>
    );
}
