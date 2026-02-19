/*
  Warnings:

  - A unique constraint covering the columns `[joinCode]` on the table `Quiz` will be added. If there are existing duplicate values, this will fail.
  - Made the column `joinCode` on table `Quiz` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Quiz" ALTER COLUMN "joinCode" SET NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Quiz_joinCode_key" ON "Quiz"("joinCode");
