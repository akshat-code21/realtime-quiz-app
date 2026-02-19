-- DropIndex
DROP INDEX "Quiz_joinCode_key";

-- AlterTable
ALTER TABLE "Quiz" ALTER COLUMN "joinCode" DROP NOT NULL,
ALTER COLUMN "joinCode" DROP DEFAULT;
