/*
  Warnings:

  - A unique constraint covering the columns `[order]` on the table `Question` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Quiz" ADD COLUMN     "currentQuestionOrder" INTEGER DEFAULT 0;

-- CreateIndex
CREATE UNIQUE INDEX "Question_order_key" ON "Question"("order");
