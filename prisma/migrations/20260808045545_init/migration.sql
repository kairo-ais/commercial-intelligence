-- CreateTable
CREATE TABLE "ResearchProject" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ResearchItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "importanceScore" INTEGER NOT NULL DEFAULT 0,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "searchText" TEXT NOT NULL DEFAULT '',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "deletedAt" DATETIME,
    CONSTRAINT "ResearchItem_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ResearchProject" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Source" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "title" TEXT,
    "publisher" TEXT,
    "publishedAt" DATETIME,
    "accessedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "rawExcerpt" TEXT,
    "note" TEXT,
    CONSTRAINT "Source_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ResearchProject" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ItemSource" (
    "itemId" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,

    PRIMARY KEY ("itemId", "sourceId"),
    CONSTRAINT "ItemSource_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ItemSource_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Tag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'GENERAL',
    "color" TEXT,
    CONSTRAINT "Tag_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ResearchProject" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ItemTag" (
    "itemId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    PRIMARY KEY ("itemId", "tagId"),
    CONSTRAINT "ItemTag_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ItemTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ItemRelation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "relationType" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ItemRelation_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ItemRelation_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Claim" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "itemId" TEXT NOT NULL,
    "sourceId" TEXT,
    "type" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "confidence" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Claim_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Claim_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Source" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserQuote" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "sourcePlatform" TEXT NOT NULL,
    "authorAlias" TEXT,
    "countryRegion" TEXT,
    "originalText" TEXT NOT NULL,
    "translation" TEXT,
    "scenario" TEXT,
    "emotion" TEXT,
    "coreNeed" TEXT,
    "currentSolution" TEXT,
    "complaint" TEXT,
    "purchaseBehavior" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "purchasedProduct" TEXT,
    "paymentRange" TEXT,
    "worthInterview" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "notes" TEXT,
    "capturedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserQuote_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Product" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "productUrl" TEXT,
    "platform" TEXT,
    "category" TEXT,
    "price" DECIMAL,
    "currency" TEXT,
    "estimatedCost" DECIMAL,
    "reviewCount" INTEGER,
    "rating" REAL,
    "salesProxy" TEXT,
    "coreSellingPoint" TEXT,
    "purchaseReason" TEXT,
    "frequentComplaint" TEXT,
    "isCustomizable" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "isIdentityCoded" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "hasPrivacyNeed" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "hasAdultAttribute" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "logisticsDifficulty" INTEGER NOT NULL DEFAULT 0,
    "returnRisk" INTEGER NOT NULL DEFAULT 0,
    "supplyChainDifficulty" INTEGER NOT NULL DEFAULT 0,
    "marginPotential" INTEGER NOT NULL DEFAULT 0,
    "improvementOpportunity" TEXT,
    "demandScore" INTEGER NOT NULL DEFAULT 0,
    "purchaseEvidenceScore" INTEGER NOT NULL DEFAULT 0,
    "painScore" INTEGER NOT NULL DEFAULT 0,
    "solvabilityScore" INTEGER NOT NULL DEFAULT 0,
    "opportunityScore" INTEGER NOT NULL DEFAULT 0,
    "recordedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Product_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Competitor" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "website" TEXT,
    "country" TEXT,
    "foundedYear" INTEGER,
    "positioning" TEXT,
    "homepagePromise" TEXT,
    "coreProducts" TEXT,
    "priceBand" TEXT,
    "coreCustomer" TEXT,
    "identityCulture" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "hasMembership" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "hasCommunity" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "tiktok" TEXT,
    "instagram" TEXT,
    "xProfile" TEXT,
    "reddit" TEXT,
    "youtube" TEXT,
    "trafficSources" TEXT,
    "seoCharacteristics" TEXT,
    "advertising" TEXT,
    "emailMarketing" TEXT,
    "paymentMethods" TEXT,
    "logistics" TEXT,
    "strengths" TEXT,
    "weaknesses" TEXT,
    "monetizationThesis" TEXT,
    "learnableStructure" TEXT,
    "riskPoints" TEXT,
    CONSTRAINT "Competitor_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ContentRecord" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "platform" TEXT NOT NULL,
    "creator" TEXT,
    "contentUrl" TEXT,
    "title" TEXT NOT NULL,
    "firstThreeSeconds" TEXT,
    "topic" TEXT,
    "format" TEXT,
    "category" TEXT NOT NULL DEFAULT 'OTHER',
    "views" INTEGER,
    "likes" INTEGER,
    "comments" INTEGER,
    "saves" INTEGER,
    "commentEmotion" TEXT,
    "productShown" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "directSale" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "cta" TEXT,
    "spreadReason" TEXT,
    "copyableStructure" TEXT,
    "targetAudience" TEXT,
    "recordedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ContentRecord_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "KolProfile" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "platform" TEXT NOT NULL,
    "profileUrl" TEXT,
    "followers" INTEGER,
    "contentDirection" TEXT,
    "audienceProfile" TEXT,
    "averageEngagement" REAL,
    "commercialization" TEXT NOT NULL DEFAULT 'UNKNOWN',
    "sponsoredFrequency" TEXT,
    "trustScore" INTEGER NOT NULL DEFAULT 0,
    "contact" TEXT,
    "estimatedRate" TEXT,
    "pastCollaborations" TEXT,
    "cooperationFit" INTEGER NOT NULL DEFAULT 0,
    "engagementQuality" INTEGER NOT NULL DEFAULT 0,
    "cooperationEase" INTEGER NOT NULL DEFAULT 0,
    "riskPenalty" INTEGER NOT NULL DEFAULT 0,
    "priorityScore" INTEGER NOT NULL DEFAULT 0,
    "riskPoints" TEXT,
    "recordedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "KolProfile_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PlatformRisk" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "platformName" TEXT NOT NULL,
    "platformType" TEXT,
    "website" TEXT,
    "allowedContent" TEXT,
    "prohibitedContent" TEXT,
    "adRestrictions" TEXT,
    "adultRestrictions" TEXT,
    "paymentRestrictions" TEXT,
    "freezeRisk" TEXT,
    "chargebackRisk" TEXT,
    "countryRestrictions" TEXT,
    "privacyRequirements" TEXT,
    "riskLevel" TEXT NOT NULL DEFAULT 'MEDIUM',
    "lastVerifiedAt" DATETIME,
    "sourceUrl" TEXT,
    "notes" TEXT,
    CONSTRAINT "PlatformRisk_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Hypothesis" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "hypothesisType" TEXT,
    "currentConfidence" INTEGER NOT NULL DEFAULT 0,
    "verificationMethod" TEXT,
    "verificationCost" TEXT,
    "verificationCycle" TEXT,
    "verificationMetric" TEXT,
    "verificationResult" TEXT,
    "status" TEXT NOT NULL DEFAULT 'UNVERIFIED',
    "nextAction" TEXT,
    "recordedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Hypothesis_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ValidationRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hypothesisId" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "cost" TEXT,
    "cycle" TEXT,
    "metric" TEXT,
    "result" TEXT NOT NULL,
    "outcome" TEXT NOT NULL,
    "recordedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ValidationRecord_hypothesisId_fkey" FOREIGN KEY ("hypothesisId") REFERENCES "Hypothesis" ("itemId") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Opportunity" (
    "itemId" TEXT NOT NULL PRIMARY KEY,
    "opportunityName" TEXT NOT NULL,
    "userWho" TEXT,
    "problem" TEXT,
    "currentSolution" TEXT,
    "whyCurrentBad" TEXT,
    "possibleProduct" TEXT,
    "demandScore" INTEGER NOT NULL DEFAULT 0,
    "purchaseEvidenceScore" INTEGER NOT NULL DEFAULT 0,
    "painScore" INTEGER NOT NULL DEFAULT 0,
    "solvabilityScore" INTEGER NOT NULL DEFAULT 0,
    "totalScore" INTEGER NOT NULL DEFAULT 0,
    "evidenceCount" INTEGER NOT NULL DEFAULT 0,
    "risk" TEXT,
    "stage" TEXT NOT NULL DEFAULT 'OBSERVE',
    "recordedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Opportunity_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WeeklyReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "weekStart" DATETIME NOT NULL,
    "weekEnd" DATETIME NOT NULL,
    "content" TEXT NOT NULL,
    "generatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "WeeklyReport_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ResearchProject" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "itemId" TEXT,
    "action" TEXT NOT NULL,
    "fieldName" TEXT,
    "oldValue" TEXT,
    "newValue" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ResearchProject" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "AuditLog_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "ResearchItem" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ImportJob" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "rowCount" INTEGER NOT NULL DEFAULT 0,
    "successCount" INTEGER NOT NULL DEFAULT 0,
    "errorCount" INTEGER NOT NULL DEFAULT 0,
    "errors" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ImportJob_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "ResearchProject" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "ResearchProject_slug_key" ON "ResearchProject"("slug");

-- CreateIndex
CREATE INDEX "ResearchItem_projectId_kind_idx" ON "ResearchItem"("projectId", "kind");

-- CreateIndex
CREATE INDEX "ResearchItem_projectId_isDemo_idx" ON "ResearchItem"("projectId", "isDemo");

-- CreateIndex
CREATE INDEX "ResearchItem_projectId_createdAt_idx" ON "ResearchItem"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "Source_projectId_platform_idx" ON "Source"("projectId", "platform");

-- CreateIndex
CREATE UNIQUE INDEX "Source_projectId_url_key" ON "Source"("projectId", "url");

-- CreateIndex
CREATE UNIQUE INDEX "Tag_projectId_name_key" ON "Tag"("projectId", "name");

-- CreateIndex
CREATE INDEX "ItemRelation_targetId_relationType_idx" ON "ItemRelation"("targetId", "relationType");

-- CreateIndex
CREATE UNIQUE INDEX "ItemRelation_sourceId_targetId_relationType_key" ON "ItemRelation"("sourceId", "targetId", "relationType");

-- CreateIndex
CREATE INDEX "Claim_itemId_type_idx" ON "Claim"("itemId", "type");

-- CreateIndex
CREATE INDEX "UserQuote_sourcePlatform_countryRegion_idx" ON "UserQuote"("sourcePlatform", "countryRegion");

-- CreateIndex
CREATE INDEX "UserQuote_purchaseBehavior_worthInterview_idx" ON "UserQuote"("purchaseBehavior", "worthInterview");

-- CreateIndex
CREATE INDEX "Product_opportunityScore_idx" ON "Product"("opportunityScore");

-- CreateIndex
CREATE INDEX "ContentRecord_platform_category_idx" ON "ContentRecord"("platform", "category");

-- CreateIndex
CREATE INDEX "KolProfile_priorityScore_idx" ON "KolProfile"("priorityScore");

-- CreateIndex
CREATE INDEX "PlatformRisk_riskLevel_idx" ON "PlatformRisk"("riskLevel");

-- CreateIndex
CREATE INDEX "Hypothesis_status_currentConfidence_idx" ON "Hypothesis"("status", "currentConfidence");

-- CreateIndex
CREATE INDEX "ValidationRecord_hypothesisId_recordedAt_idx" ON "ValidationRecord"("hypothesisId", "recordedAt");

-- CreateIndex
CREATE INDEX "Opportunity_totalScore_stage_idx" ON "Opportunity"("totalScore", "stage");

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyReport_projectId_weekStart_weekEnd_key" ON "WeeklyReport"("projectId", "weekStart", "weekEnd");

-- CreateIndex
CREATE INDEX "AuditLog_projectId_createdAt_idx" ON "AuditLog"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "ImportJob_projectId_createdAt_idx" ON "ImportJob"("projectId", "createdAt");
