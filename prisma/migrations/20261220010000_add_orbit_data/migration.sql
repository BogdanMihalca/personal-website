-- CreateTable
CREATE TABLE "OrbitData" (
    "satelliteId" INTEGER NOT NULL,
    "line1" TEXT NOT NULL,
    "line2" TEXT NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL,
    "nextCheckAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OrbitData_pkey" PRIMARY KEY ("satelliteId")
);
