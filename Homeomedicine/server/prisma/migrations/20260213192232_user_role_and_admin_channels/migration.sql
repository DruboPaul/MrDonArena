-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT,
    "phone" TEXT,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "age" INTEGER,
    "gender" TEXT,
    "district" TEXT,
    "upazila" TEXT,
    "address" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "profession" TEXT,
    "expertise" TEXT,
    "qualifications" TEXT,
    "experience" INTEGER,
    "photoUrl" TEXT,
    "bio" TEXT,
    "telegramChatId" TEXT,
    "adminEmail" TEXT,
    "messenger" TEXT,
    "whatsapp" TEXT,
    "telegramBotId" TEXT,
    "resetToken" TEXT,
    "resetTokenExpiry" DATETIME,
    "loginAttempts" INTEGER NOT NULL DEFAULT 0,
    "lockedUntil" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_User" ("active", "address", "age", "bio", "createdAt", "district", "email", "experience", "expertise", "gender", "id", "isActive", "lockedUntil", "loginAttempts", "name", "password", "phone", "photoUrl", "qualifications", "resetToken", "resetTokenExpiry", "role", "telegramChatId", "upazila", "updatedAt") SELECT "active", "address", "age", "bio", "createdAt", "district", "email", "experience", "expertise", "gender", "id", "isActive", "lockedUntil", "loginAttempts", "name", "password", "phone", "photoUrl", "qualifications", "resetToken", "resetTokenExpiry", "role", "telegramChatId", "upazila", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
