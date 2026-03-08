-- CreateTable
CREATE TABLE "Generation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "prompt" TEXT NOT NULL,
    "enhancedPrompt" TEXT,
    "model" TEXT NOT NULL DEFAULT 'seedream-4-5-251128',
    "aspectRatio" TEXT NOT NULL DEFAULT '1:1',
    "quality" TEXT NOT NULL DEFAULT '2K',
    "imagePath" TEXT NOT NULL,
    "originalUrl" TEXT,
    "revisedPrompt" TEXT,
    "referenceImagePath" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
