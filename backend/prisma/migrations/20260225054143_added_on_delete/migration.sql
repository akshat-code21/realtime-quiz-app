-- DropForeignKey
ALTER TABLE "UserQuizScore" DROP CONSTRAINT "UserQuizScore_quizId_fkey";

-- AddForeignKey
ALTER TABLE "UserQuizScore" ADD CONSTRAINT "UserQuizScore_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "Quiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;
