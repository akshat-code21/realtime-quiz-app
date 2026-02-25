import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/layouts/AppLayout";
import { QuizCard } from "@/components/QuizCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { DashboardSkeleton } from "@/components/ui/Skeleton";
import { Plus, LayoutGrid, FileText, Radio, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Quiz } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { quizApi } from "@/api/apiClient";

type FilterTab = "all" | "DRAFT" | "ACTIVE" | "COMPLETED";

const tabs: { key: FilterTab; label: string; icon: React.ElementType }[] = [
  { key: "all", label: "All", icon: LayoutGrid },
  { key: "DRAFT", label: "Drafts", icon: FileText },
  { key: "ACTIVE", label: "Live", icon: Radio },
  { key: "COMPLETED", label: "Completed", icon: Trophy },
];

export function HostDashboard() {
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const navigate = useNavigate();
  const query = useQuery({ queryKey: ["quizzes"], queryFn: () => quizApi.getAllQuizzes(), staleTime: 45 * 1000 })
  console.log(query.data);
  

  const filteredQuizzes =
    activeTab === "all"
      ? query.data
      : query.data?.filter((q: Quiz) => q.status === activeTab);

  const stats = {
    total: query.data?.length,
    live: query.data?.filter((q: Quiz) => q.status === "ACTIVE").length,
    participants: query.data?.reduce((sum: number, q: Quiz) => sum + q.participants.length, 0),
  };

  return (
    <AppLayout>
      {query.isPending ? (
        <DashboardSkeleton />
      ) : (
        <div className="space-y-8">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
                Your Quizzes
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Manage and monitor your interactive sessions
              </p>
            </div>
            <Button onClick={() => navigate("/create")}>
              <Plus className="h-4 w-4" />
              New Quiz
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <StatCard label="Total Quizzes" value={stats.total} />
            <StatCard label="Live Now" value={stats.live} highlight />
            <StatCard label="Participants" value={stats.participants} />
          </div>

          {/* Tabs */}
          <div className="flex gap-1 rounded-xl bg-muted/50 p-1">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all duration-150 cursor-pointer",
                  activeTab === tab.key
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <tab.icon className="h-3 w-3" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Quiz list */}
          {filteredQuizzes.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-6 w-6" />}
              title="No quizzes found"
              description={
                activeTab === "all"
                  ? "Create your first quiz to get started"
                  : `No ${activeTab} quizzes yet`
              }
              action={
                activeTab === "all" ? (
                  <Button onClick={() => navigate("/create")}>
                    <Plus className="h-4 w-4" />
                    Create Quiz
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredQuizzes?.map((quiz: Quiz) => (
                <QuizCard key={quiz.id} quiz={quiz} />
              ))}
            </div>
          )}
        </div>
      )}
    </AppLayout>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  highlight?: boolean;
}

function StatCard({ label, value, highlight }: StatCardProps) {
  return (
    <div className="card flex flex-col items-center justify-center py-4 text-center">
      <span
        className={cn(
          "text-2xl font-bold",
          highlight ? "text-primary" : "text-foreground",
        )}
      >
        {value}
      </span>
      <span className="mt-0.5 text-xs text-muted-foreground">{label}</span>
    </div>
  );
}
