-- AlterTable
ALTER TABLE "User" ADD COLUMN "emailVerifiedAt" DATETIME;
ALTER TABLE "User" ADD COLUMN "pendingUniversity" TEXT;
ALTER TABLE "User" ADD COLUMN "verifyTokenExpiresAt" DATETIME;
ALTER TABLE "User" ADD COLUMN "verifyTokenHash" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "User_verifyTokenHash_key" ON "User"("verifyTokenHash");

