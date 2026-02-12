import { Quiz } from "@/types";
import { Link } from "react-router-dom";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge"; // Ensure Badge exists or use a div
import { Button } from "@/components/ui/button";
import { Play, Edit, MoreVertical, Users } from "lucide-react";

interface QuizCardProps {
  quiz: Quiz;
}

export function QuizCard({ quiz }: QuizCardProps) {
  return (
    <Card className="group relative overflow-hidden transition-all hover:shadow-lg dark:hover:shadow-primary/5 hover:border-primary/50">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <Badge variant={quiz.status === 'active' ? 'default' : 'secondary'} className="mb-2">
            {quiz.status.toUpperCase()}
          </Badge>
          <Button variant="ghost" size="icon" className="-mr-2 h-8 w-8 text-muted-foreground">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
        <CardTitle className="text-xl font-bold tracking-tight line-clamp-1">{quiz.title}</CardTitle>
        <p className="text-sm text-muted-foreground line-clamp-2 min-h-[2.5rem] mt-1">
          {quiz.description}
        </p>
      </CardHeader>
      <CardContent className="pb-3">
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <span className="font-medium text-foreground">{quiz.questions.length}</span> Questions
          </div>
          <div className="flex items-center gap-1">
             <Users className="h-4 w-4" /> 
             <span>0 Participants</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-3 border-t bg-secondary/20 flex gap-2">
        <Link to={`/host/live/${quiz.id}`} className="w-full">
          <Button className="w-full gap-2 shadow-lg shadow-primary/20 group-hover:shadow-primary/30 transition-all">
            <Play className="h-4 w-4 fill-current" /> Launch
          </Button>
        </Link>
        <Button variant="outline" size="icon" className="shrink-0">
          <Edit className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
