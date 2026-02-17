import { AppLayout } from '@/layouts/AppLayout';
import { JoinForm } from '@/components/JoinForm';
import { Hash } from 'lucide-react';

export function JoinQuiz() {
    return (
        <AppLayout>
            <div className="mx-auto max-w-sm pt-16">
                <div className="animate-fade-in-up mb-10 text-center">
                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-lg shadow-primary/10 transition-transform duration-300 hover:scale-110">
                        <Hash className="h-7 w-7" />
                    </div>
                    <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                        Join a Quiz
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Enter the code shared by your host to join
                    </p>
                </div>
                <div className="animate-fade-in-up card-elevated p-8" style={{ animationDelay: '100ms' }}>
                    <JoinForm />
                </div>
            </div>
        </AppLayout>
    );
}
