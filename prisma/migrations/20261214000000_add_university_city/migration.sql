-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_University" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "shortName" TEXT NOT NULL,
    "emailDomain" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL DEFAULT '',
    "latitude" REAL,
    "longitude" REAL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_University" ("address", "createdAt", "emailDomain", "id", "latitude", "longitude", "name", "shortName") SELECT "address", "createdAt", "emailDomain", "id", "latitude", "longitude", "name", "shortName" FROM "University";
DROP TABLE "University";
ALTER TABLE "new_University" RENAME TO "University";
CREATE UNIQUE INDEX "University_name_key" ON "University"("name");
CREATE UNIQUE INDEX "University_emailDomain_key" ON "University"("emailDomain");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

