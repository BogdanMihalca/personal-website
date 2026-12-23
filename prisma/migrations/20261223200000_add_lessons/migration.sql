-- CreateEnum
CREATE TYPE "LessonState" AS ENUM ('SUGGESTED', 'ACTIVE', 'DISMISSED');

-- AlterTable
ALTER TABLE "BlogRun" ADD COLUMN     "learnedAt" TIMESTAMP(3),
ADD COLUMN     "lessonsAskedAt" TIMESTAMP(3),
ADD COLUMN     "wishes" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "Lesson" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "example" TEXT,
    "state" "LessonState" NOT NULL DEFAULT 'SUGGESTED',
    "seen" INTEGER NOT NULL DEFAULT 1,
    "postId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lesson_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Lesson_state_createdAt_idx" ON "Lesson"("state", "createdAt");

-- AddForeignKey
ALTER TABLE "Lesson" ADD CONSTRAINT "Lesson_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE SET NULL ON UPDATE CASCADE;

