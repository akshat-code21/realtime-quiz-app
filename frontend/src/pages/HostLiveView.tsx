import { MOCK_QUIZZES } from "@/data/mock";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Users, ChevronRight, BarChart2 } from "lucide-react";

export function HostLiveView() {
  const { id } = useParams();
  const quiz = MOCK_QUIZZES.find(q => q.id === id) || MOCK_QUIZZES[0];
  
  // Mock results data
  const mockResults = [
    { label: "Option A", count: 12, height: "60%" },
    { label: "Option B", count: 45, height: "100%" },
    { label: "Option C", count: 8, height: "40%" },
    { label: "Option D", count: 20, height: "70%" },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
          <div className="bg-secondary/50 px-4 py-2 rounded-lg font-mono text-xl font-bold tracking-widest">
            {quiz.code}
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-5 w-5" />
            <span className="text-lg font-medium">85</span>
          </div>
        </div>
        
        <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
                <BarChart2 className="h-4 w-4" /> Show Results
            </Button>
            <Button className="gap-2 rounded-xl px-6 shadow-lg shadow-primary/20">
                Next Question <ChevronRight className="h-4 w-4" />
            </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center relative">
        <h2 className="text-3xl md:text-5xl font-bold text-center mb-16 max-w-4xl leading-tight">
          {quiz.questions[0].question}
        </h2>

        {/* Chart Area */}
        <div className="flex items-end justify-center gap-4 md:gap-12 w-full max-w-4xl h-64 md:h-96">
            {mockResults.map((result, i) => (
                <div key={i} className="flex flex-col items-center gap-4 w-full group cursor-pointer">
                    <div className="text-xl font-bold opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0 duration-300">
                        {result.count}
                    </div>
                    <div 
                        className="w-full bg-primary/20 rounded-t-xl relative overflow-hidden transition-all duration-1000 ease-out hover:bg-primary/30"
                        style={{ height: result.height }}
                    >
                        <div className="absolute bottom-0 left-0 right-0 bg-primary h-0 transition-all duration-[2s] ease-out" style={{ height: '100%' }}></div>
                    </div>
                    <div className="text-lg font-medium text-muted-foreground">{result.label}</div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}
