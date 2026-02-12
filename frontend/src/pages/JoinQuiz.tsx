import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";

export function JoinQuiz() {
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;
    
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      navigate(`/play/${code}`);
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <div className="w-full max-w-md space-y-8 p-8 rounded-3xl bg-card border shadow-xl">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Join a Session</h1>
          <p className="text-muted-foreground">Enter the code displayed on the host screen.</p>
        </div>

        <form onSubmit={handleJoin} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="code" className="sr-only">Access Code</Label>
            <Input 
              id="code" 
              placeholder="1234 5678" 
              className="text-center text-2xl tracking-widest h-16 rounded-xl font-mono uppercase bg-secondary/50 border-transparent focus:border-primary focus:bg-background transition-all"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              maxLength={8}
            />
          </div>
          
          <Button 
            type="submit" 
            size="lg" 
            className="w-full h-14 text-lg rounded-xl"
            disabled={!code || isLoading}
          >
            {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
            Enter
          </Button>
        </form>
      </div>
    </div>
  );
}
