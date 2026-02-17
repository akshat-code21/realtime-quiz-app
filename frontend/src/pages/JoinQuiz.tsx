import { AppLayout } from '@/layouts/AppLayout';
import { JoinForm } from '@/components/JoinForm';
import { Hash } from 'lucide-react';

export function JoinQuiz() {
    return (
        <AppLayout>
            <div className="mx-auto max-w-sm pt-12">
                <div className="mb-8 text-center">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <Hash className="h-6 w-6" />
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-foreground">
                        Join a Quiz
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Enter the code shared by your host to join
                    </p>
                </div>
                <div className="card">
                    <JoinForm />
                </div>
            </div>
        </AppLayout>
    );
}
