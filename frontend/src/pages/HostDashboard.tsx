import { MOCK_QUIZZES } from "@/data/mock";
import { QuizCard } from "@/components/features/quiz/QuizCard";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

export function HostDashboard() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Quizzes</h1>
          <p className="text-muted-foreground">Manage your presentations and games.</p>
        </div>
        <Button size="lg" className="rounded-xl shadow-lg shadow-primary/25">
          <Plus className="mr-2 h-5 w-5" />
          New Presentation
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {MOCK_QUIZZES.map((quiz) => (
          <QuizCard key={quiz.id} quiz={quiz} />
        ))}
        
        {/* New Quiz Placeholder */}
        <button className="group relative flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-muted-foreground/25 bg-muted/50 p-8 hover:border-primary/50 hover:bg-muted/80 transition-all">
          <div className="rounded-full bg-background p-4 shadow-sm group-hover:scale-110 transition-transform">
            <Plus className="h-6 w-6 text-muted-foreground group-hover:text-primary" />
          </div>
          <span className="font-medium text-muted-foreground group-hover:text-foreground">Create from scratch</span>
        </button>
      </div>
    </div>
  );
}
