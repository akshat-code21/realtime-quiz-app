import { Link } from 'react-router-dom';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Button } from '@/components/ui/Button';
import { useInView } from '@/hooks/useInView';
import {
    Users,
    BarChart3,
    Clock,
    Shield,
    Layers,
    ArrowRight,
    CheckCircle2,
    Plus,
    LayoutGrid,
    FileText,
    Radio,
    Trophy,
    Play,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { HugeiconsIcon } from '@hugeicons/react';
import { Quiz02Icon } from '@hugeicons/core-free-icons';
import type { ReactNode } from 'react';

const features = [
    {
        icon: () => <HugeiconsIcon icon={Quiz02Icon} />,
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
    const [heroRef, heroInView] = useInView<HTMLDivElement>(0.1);
    const [statsRef, statsInView] = useInView<HTMLDivElement>(0.2);
    const [featuresRef, featuresInView] = useInView<HTMLDivElement>(0.1);
    const [ctaRef, ctaInView] = useInView<HTMLDivElement>(0.2);

    return (
        <PublicLayout>
            {/* Hero */}
            <section className="relative overflow-hidden">
                {/* Animated grid background */}
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <div
                        className="absolute inset-0 opacity-[0.03]"
                        style={{
                            backgroundImage: `linear-gradient(var(--fg) 1px, transparent 1px), linear-gradient(90deg, var(--fg) 1px, transparent 1px)`,
                            backgroundSize: '64px 64px',
                        }}
                    />
                    {/* Floating orbs */}
                    <div className="animate-float absolute left-[15%] top-[25%] h-2 w-2 rounded-full bg-primary/30" />
                    <div className="animate-float absolute right-[20%] top-[35%] h-1.5 w-1.5 rounded-full bg-primary/20" style={{ animationDelay: '2s' }} />
                    <div className="animate-float absolute left-[40%] top-[60%] h-1 w-1 rounded-full bg-primary/25" style={{ animationDelay: '4s' }} />
                </div>

                <div
                    ref={heroRef}
                    className="mx-auto max-w-7xl px-6 pb-24 pt-24 sm:pt-32 lg:px-8 lg:pt-40"
                >
                    <div className="mx-auto max-w-4xl text-center">
                        {/* Headline */}
                        <h1
                            className={`font-display mb-6 text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-7xl transition-all duration-700 delay-100 ${heroInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                                }`}
                            style={{ lineHeight: '1.08' }}
                        >
                            Engage your audience
                            <br />
                            <span className="bg-linear-to-r from-primary via-primary to-orange-400 bg-clip-text text-transparent">
                                in real time
                            </span>
                        </h1>

                        {/* Subheading */}
                        <p
                            className={`font-display mx-auto mb-12 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl transition-all duration-700 delay-200 ${heroInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                                }`}
                        >
                            Create interactive quizzes. Share a code, get instant responses.
                            The fastest way to turn passive audiences into active participants.
                        </p>

                        {/* CTAs */}
                        <div
                            className={`flex flex-col items-center justify-center gap-4 sm:flex-row transition-all duration-700 delay-300 ${heroInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                                }`}
                        >
                            <Link to="/register">
                                <Button size="lg" className="font-display rounded-none px-4 py-2 text-base">
                                    Start Hosting
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                            <Link to="/join">
                                <Button variant="secondary" size="lg" className="font-display rounded-none px-4 py-2 text-base">
                                    Join a Quiz
                                </Button>
                            </Link>
                        </div>
                    </div>

                    {/* Static dashboard preview */}
                    <div
                        className={`mx-auto mt-20 max-w-5xl transition-all duration-1000 delay-500 ${heroInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
                            }`}
                    >
                        <div className="relative">
                            {/* Glow behind the preview */}
                            <div className="absolute -inset-4 rounded-3xl bg-linear-to-b from-primary/10 via-primary/5 to-transparent blur-2xl" />

                            <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card shadow-2xl shadow-black/20">
                                {/* Window chrome */}
                                <div className="flex items-center gap-2 border-b border-border/60 px-5 py-3.5">
                                    <div className="h-3 w-3 rounded-full bg-destructive/30" />
                                    <div className="h-3 w-3 rounded-full bg-warning/30" />
                                    <div className="h-3 w-3 rounded-full bg-success/30" />
                                    <div className="ml-4 flex-1">
                                        <div className="mx-auto flex h-6 w-56 items-center justify-center rounded-lg bg-muted/50 text-[10px] font-medium text-muted-foreground/60">
                                            quizly.app/dashboard
                                        </div>
                                    </div>
                                </div>

                                {/* Dashboard content — non-interactive */}
                                <div className="pointer-events-none select-none p-6 sm:p-8">
                                    {/* Header row */}
                                    <div className="mb-6 flex items-center justify-between">
                                        <div>
                                            <h3 className="font-display text-lg font-bold tracking-tight text-foreground sm:text-xl">
                                                Your Quizzes
                                            </h3>
                                            <p className="mt-0.5 text-xs text-muted-foreground">
                                                Manage and monitor your interactive sessions
                                            </p>
                                        </div>
                                        <span className="btn-primary inline-flex items-center gap-1.5 rounded-none px-3.5 py-2 text-xs font-semibold">
                                            <Plus className="h-3.5 w-3.5" />
                                            New Quiz
                                        </span>
                                    </div>

                                    {/* Stat cards */}
                                    <div className="mb-6 grid grid-cols-3 gap-3">
                                        {[
                                            { value: '5', label: 'Total Quizzes' },
                                            { value: '2', label: 'Live Now', highlight: true },
                                            { value: '128', label: 'Participants' },
                                        ].map((s) => (
                                            <div
                                                key={s.label}
                                                className="card flex flex-col items-center justify-center py-3.5 text-center"
                                            >
                                                <span className={`text-xl font-bold sm:text-2xl ${s.highlight ? 'text-primary' : 'text-foreground'}`}>
                                                    {s.value}
                                                </span>
                                                <span className="mt-0.5 text-[10px] text-muted-foreground">{s.label}</span>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Filter tabs */}
                                    <div className="mb-5 flex gap-1 rounded-xl bg-muted/50 p-1">
                                        {[
                                            { label: 'All', icon: LayoutGrid, active: true },
                                            { label: 'Drafts', icon: FileText, active: false },
                                            { label: 'Live', icon: Radio, active: false },
                                            { label: 'Completed', icon: Trophy, active: false },
                                        ].map((tab) => (
                                            <span
                                                key={tab.label}
                                                className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-[10px] font-medium sm:text-xs ${tab.active
                                                    ? 'bg-card text-foreground shadow-sm'
                                                    : 'text-muted-foreground'
                                                    }`}
                                            >
                                                <tab.icon className="h-3 w-3" />
                                                <span className="hidden sm:inline">{tab.label}</span>
                                            </span>
                                        ))}
                                    </div>

                                    {/* Quiz cards */}
                                    <div className="space-y-2.5">
                                        {[
                                            { title: 'JavaScript Fundamentals', desc: 'Core concepts of modern JS', status: 'Active' as const, badge: 'success' as const, participants: 42, code: 'JS-204', date: 'May 2, 2026' },
                                            { title: 'React Hooks Deep Dive', desc: 'useState, useEffect and custom hooks', status: 'Draft' as const, badge: 'outline' as const, participants: 0, code: 'RH-118', date: 'May 1, 2026' },
                                            { title: 'CSS Grid & Flexbox', desc: 'Modern layout techniques', status: 'Completed' as const, badge: 'default' as const, participants: 86, code: 'CG-305', date: 'Apr 28, 2026' },
                                        ].map((q) => (
                                            <div
                                                key={q.code}
                                                className="card group rounded-none transition-none"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0 flex-1">
                                                        <div className="mb-1 flex items-center gap-2">
                                                            <span className="truncate text-sm font-semibold text-foreground">
                                                                {q.title}
                                                            </span>
                                                            <span
                                                                className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-[10px] font-semibold ${q.badge === 'success'
                                                                    ? 'border-success/20 bg-success/10 text-success'
                                                                    : q.badge === 'outline'
                                                                        ? 'border-border bg-transparent text-muted-foreground'
                                                                        : 'border-border bg-muted text-foreground'
                                                                    }`}
                                                            >
                                                                {q.status}
                                                            </span>
                                                        </div>
                                                        <p className="mb-2 text-xs text-muted-foreground">{q.desc}</p>
                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted-foreground">
                                                            <span className="inline-flex items-center gap-1">
                                                                <Clock className="h-2.5 w-2.5" />
                                                                {q.date}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1">
                                                                <Users className="h-2.5 w-2.5" />
                                                                {q.participants} participants
                                                            </span>
                                                            <span className="font-mono tracking-wide text-muted-foreground/60">
                                                                #{q.code}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <span className="btn-secondary inline-flex shrink-0 items-center gap-1 rounded-none px-3 py-1.5 text-[10px] font-semibold">
                                                        {q.status === 'Active' && <><Play className="h-2.5 w-2.5" /> Manage</>}
                                                        {q.status === 'Draft' && <><Play className="h-2.5 w-2.5" /> Start</>}
                                                        {q.status === 'Completed' && <><BarChart3 className="h-2.5 w-2.5" /> Results</>}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section ref={statsRef} className="font-display relative border-y border-border/40 bg-muted/20">
                <div className="mx-auto grid max-w-7xl grid-cols-2 sm:grid-cols-4">
                    {stats.map((stat, idx) => (
                        <div
                            key={stat.label}
                            className={`group flex flex-col items-center px-6 py-12 text-center transition-all duration-700 sm:py-14 ${statsInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                                }`}
                            style={{ transitionDelay: `${idx * 100}ms` }}
                        >
                            <p className="font-display text-3xl font-bold tracking-tight text-foreground transition-transform duration-300 group-hover:scale-110 sm:text-4xl">
                                {stat.value}
                            </p>
                            <p className="mt-2 text-sm text-muted-foreground">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Features */}
            <section ref={featuresRef} className="py-24 sm:py-32">
                <div className="mx-auto max-w-7xl px-6 lg:px-8">
                    <div className="mx-auto mb-16 max-w-2xl text-center">
                        <h2
                            className={`font-display mb-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl transition-all duration-700 ${featuresInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                                }`}
                        >
                            Everything you need to engage
                        </h2>
                        <p
                            className={`font-display text-lg text-muted-foreground transition-all duration-700 delay-100 ${featuresInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                                }`}
                        >
                            A complete toolkit for live interactive sessions — no complexity, no compromises.
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature, idx) => (
                            <FeatureCard
                                key={feature.title}
                                icon={feature.icon}
                                title={feature.title}
                                description={feature.description}
                                index={idx}
                                isVisible={featuresInView}
                            />
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section ref={ctaRef} className="relative overflow-hidden border-t border-border/40 py-24 sm:py-32">
                {/* Subtle background pattern */}
                <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                    <div className="absolute inset-0 bg-linear-to-b from-muted/10 via-transparent to-muted/10" />
                    <div className="absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/4 blur-[100px]" />
                </div>

                <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
                    <div
                        className={`mx-auto max-w-3xl text-center transition-all duration-700 ${ctaInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                            }`}
                    >
                        <h2 className="font-display mb-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                            Ready to transform
                            <br />
                            your sessions?
                        </h2>
                        <p className="font-display mb-10 text-lg text-muted-foreground">
                            Join thousands of educators, trainers, and speakers already using Quizly
                            to create unforgettable interactive experiences.
                        </p>
                        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                            <Link to="/register">
                                <Button size="lg" className="px-4 py-2 text-base">
                                    Get Started Free
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        </div>
                        <div className="font-display mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-muted-foreground">
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-success" />
                                Free to start
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-success" />
                                No credit card required
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-success" />
                                Unlimited participants
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border/40 py-12">
                <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 sm:flex-row lg:px-8">
                    <div className="flex items-center gap-2.5 text-muted-foreground">
                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                            <HugeiconsIcon
                                icon={Quiz02Icon}
                                size={16}
                                color="currentColor"
                                strokeWidth={1.5}
                            />
                        </div>
                        <span className="font-display text-sm font-bold text-foreground">Quizly</span>
                    </div>
                    <p className="font-display text-xs text-muted-foreground">
                        &copy; {new Date().getFullYear()} Quizly. All rights reserved.
                    </p>
                    <div className="font-display flex gap-6 text-sm text-muted-foreground">
                        <button className="cursor-pointer transition-colors duration-200 hover:text-foreground">Privacy</button>
                        <button className="cursor-pointer transition-colors duration-200 hover:text-foreground">Terms</button>
                        <button className="cursor-pointer transition-colors duration-200 hover:text-foreground">Contact</button>
                    </div>
                </div>
            </footer>
        </PublicLayout>
    );
}

/* ===== Feature card with staggered animation ===== */

interface FeatureCardProps {
    icon: LucideIcon | (() => ReactNode);
    title: string;
    description: string;
    index: number;
    isVisible: boolean;
}

function FeatureCard({ icon: Icon, title, description, index, isVisible }: FeatureCardProps) {
    return (
        <div
            className={`font-display group relative rounded-2xl border border-border/50 bg-card p-7 transition-all duration-500 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/4 hover:-translate-y-1 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
            style={{ transitionDelay: `${index * 80}ms` }}
        >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/8 text-primary transition-all duration-300 group-hover:bg-primary/12 group-hover:scale-110">
                <Icon className="h-5 w-5" />
            </div>
            <h3 className="mb-2 text-base font-semibold text-foreground">
                {title}
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
                {description}
            </p>
        </div>
    );
}
