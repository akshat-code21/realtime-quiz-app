import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Users, Zap } from "lucide-react";

export function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center gap-12">
      <div className="space-y-6 max-w-3xl animate-in fade-in zoom-in-95 duration-1000">
        <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary/10 text-primary hover:bg-primary/20">
          <Sparkles className="mr-1 h-3 w-3" /> New V2.0 Available
        </div>
        <h1 className="text-4xl md:text-7xl font-extrabold tracking-tight lg:text-8xl bg-gradient-to-b from-foreground to-foreground/50 bg-clip-text text-transparent pb-2">
          Engage your audience <br className="hidden md:block" /> in real-time.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Create interactive presentations, quizzes, and polls. 
          Get instant feedback and visualize results live.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
        <div className="flex-1 relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-primary to-purple-600 rounded-xl blur opacity-30 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
          <Link to="/join">
            <Button size="lg" className="w-full h-14 text-lg rounded-xl relative bg-background hover:bg-background/90 text-foreground border-0">
              <Users className="mr-2 h-5 w-5 text-primary" />
              Join Quiz
            </Button>
          </Link>
        </div>

        <div className="flex-1 relative group">
           <Link to="/host/dashboard">
            <Button size="lg" className="w-full h-14 text-lg rounded-xl shadow-xl shadow-primary/20">
              <Zap className="mr-2 h-5 w-5" />
              Create Quiz
            </Button>
          </Link>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 w-full max-w-5xl text-left">
        {[
          { title: "Live Polls", desc: "Get opinions in real-time with instant visualization." },
          { title: "Quizzes", desc: "Gamify your presentations with competitive leaderboards." },
          { title: "Q&A", desc: "Let your audience ask questions and upvote the best ones." }
        ].map((feature, i) => (
          <div key={i} className="p-6 rounded-2xl border bg-card/50 backdrop-blur-sm hover:bg-secondary/50 transition-colors">
            <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
            <p className="text-muted-foreground">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
