-- CreateEnum
CREATE TYPE "IdeaState" AS ENUM ('SAVED', 'SUGGESTED', 'QUEUED', 'NEEDS_ANSWERS', 'WRITING', 'DRAFT_READY', 'STOPPED', 'DISMISSED');

-- CreateTable
CREATE TABLE "Idea" (
    "id" SERIAL NOT NULL,
    "text" TEXT NOT NULL,
    "know" TEXT,
    "links" TEXT[],
    "shelf" TEXT,
    "state" "IdeaState" NOT NULL DEFAULT 'SAVED',
    "questions" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Idea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogRun" (
    "id" TEXT NOT NULL,
    "ideaId" INTEGER NOT NULL,
    "trigger" TEXT NOT NULL,
    "step" TEXT NOT NULL,
    "error" TEXT,
    "report" JSONB,
    "postId" INTEGER,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "endedAt" TIMESTAMP(3),

    CONSTRAINT "BlogRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Idea_state_createdAt_idx" ON "Idea"("state", "createdAt");

-- CreateIndex
CREATE INDEX "BlogRun_ideaId_startedAt_idx" ON "BlogRun"("ideaId", "startedAt");

-- CreateIndex
CREATE INDEX "BlogRun_postId_idx" ON "BlogRun"("postId");

-- CreateIndex
CREATE INDEX "BlogRun_startedAt_idx" ON "BlogRun"("startedAt");

-- AddForeignKey
ALTER TABLE "BlogRun" ADD CONSTRAINT "BlogRun_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "Idea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BlogRun" ADD CONSTRAINT "BlogRun_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE SET NULL ON UPDATE CASCADE;
