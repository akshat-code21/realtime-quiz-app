/*
  Warnings:

  - A unique constraint covering the columns `[joinCode]` on the table `Quiz` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Quiz" ADD COLUMN     "joinCode" TEXT NOT NULL DEFAULT 'ABC2025';

-- CreateIndex
CREATE UNIQUE INDEX "Quiz_joinCode_key" ON "Quiz"("joinCode");
