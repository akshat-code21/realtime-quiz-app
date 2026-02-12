import { useState } from "react";
import { useParams } from "react-router-dom";
import { QuestionDisplay } from "@/components/features/participant/QuestionDisplay";
import { MOCK_QUIZZES } from "@/data/mock";
import { Loader2 } from "lucide-react";

export function ParticipantGame() {
  const { code } = useParams();
  const [hasJoined, setHasJoined] = useState(false);
  const [nickname, setNickname] = useState("");
  
  // Simulation State
  const quiz = MOCK_QUIZZES[0]; // Just picking the first one for demo
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isWaiting, setIsWaiting] = useState(false);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname) return;
    setHasJoined(true);
  };

  const handleAnswer = (index: number) => {
    console.log("Answered:", index);
    setIsWaiting(true);
    
    // Simulate host moving to next question
    setTimeout(() => {
      setIsWaiting(false);
      if (currentQuestionIndex < quiz.questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        // End of quiz
        alert("Quiz Finished!");
      }
    }, 3000);
  };

  if (!hasJoined) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in zoom-in-95 duration-500">
        <div className="w-full max-w-sm space-y-6 text-center">
          <h1 className="text-2xl font-bold">Enter your nickname</h1>
          <form onSubmit={handleJoin} className="space-y-4">
            <input
              type="text"
              placeholder="Nickname"
              className="flex h-14 w-full rounded-xl border border-input bg-background px-4 py-2 text-lg ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 text-center shadow-sm"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              autoFocus
            />
            <button 
              type="submit"
              disabled={!nickname}
              className="inline-flex items-center justify-center rounded-xl text-lg font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-12 px-8 py-2 w-full shadow-lg shadow-primary/25"
            >
              Join Game
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (isWaiting) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 animate-in fade-in duration-500">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full animate-pulse"></div>
          <Loader2 className="h-16 w-16 animate-spin text-primary relative z-10" />
        </div>
        <h2 className="text-xl font-medium text-muted-foreground animate-pulse">
          Answer submitted! <br/> Waiting for next question...
        </h2>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] w-full py-8">
      <QuestionDisplay 
        question={quiz.questions[currentQuestionIndex]} 
        onAnswer={handleAnswer} 
      />
    </div>
  );
}
