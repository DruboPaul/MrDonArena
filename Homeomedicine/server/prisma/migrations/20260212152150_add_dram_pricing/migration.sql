-- CreateTable
CREATE TABLE "DramPricing" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "potencyStart" INTEGER NOT NULL,
    "potencyEnd" INTEGER NOT NULL,
    "quarterPrice" REAL NOT NULL,
    "halfPrice" REAL NOT NULL,
    "onePrice" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
