-- CreateTable
CREATE TABLE "MortgageCredit" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "bank" TEXT NOT NULL,
    "product" TEXT NOT NULL,
    "basePaymentTotal" REAL NOT NULL,
    "baseInterest" REAL NOT NULL,
    "disbursementTime" TEXT NOT NULL,
    "catWithoutVat" REAL NOT NULL,
    "minAmount" REAL NOT NULL,
    "maxAmount" REAL NOT NULL,
    "minTerm" INTEGER NOT NULL,
    "maxTerm" INTEGER NOT NULL,
    "availableStates" TEXT NOT NULL,
    "paymentMethods" TEXT NOT NULL,
    "logo" TEXT,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
