CREATE TABLE "SeoPage" (
  "id" TEXT NOT NULL,
  "gymId" TEXT,
  "scopeSlug" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "url" TEXT NOT NULL,
  "published" BOOLEAN NOT NULL DEFAULT true,
  "metaTitle" TEXT,
  "description" TEXT,
  "keywords" TEXT,
  "canonical" TEXT,
  "robots" TEXT NOT NULL DEFAULT 'index,follow',
  "author" TEXT,
  "language" TEXT NOT NULL DEFAULT 'en',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SeoPage_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "SeoOpenGraph" (
  "id" TEXT NOT NULL,
  "pageId" TEXT NOT NULL,
  "title" TEXT,
  "description" TEXT,
  "image" TEXT,
  "imageAlt" TEXT,
  "type" TEXT NOT NULL DEFAULT 'website',
  "siteName" TEXT,
  "locale" TEXT NOT NULL DEFAULT 'en_US',
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SeoOpenGraph_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "SeoTwitter" (
  "id" TEXT NOT NULL,
  "pageId" TEXT NOT NULL,
  "card" TEXT NOT NULL DEFAULT 'summary_large_image',
  "title" TEXT,
  "description" TEXT,
  "image" TEXT,
  "imageAlt" TEXT,
  "site" TEXT,
  "creator" TEXT,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SeoTwitter_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "SeoSchema" (
  "id" TEXT NOT NULL,
  "pageId" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "data" JSONB NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SeoSchema_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "SeoImage" (
  "id" TEXT NOT NULL,
  "pageId" TEXT,
  "url" TEXT NOT NULL,
  "fileName" TEXT NOT NULL,
  "title" TEXT,
  "alt" TEXT,
  "description" TEXT,
  "caption" TEXT,
  "keywords" TEXT,
  "width" INTEGER,
  "height" INTEGER,
  "mimeType" TEXT,
  "fileSize" INTEGER,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SeoImage_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "SeoRedirect" (
  "id" TEXT NOT NULL,
  "gymId" TEXT,
  "source" TEXT NOT NULL,
  "target" TEXT NOT NULL,
  "status" INTEGER NOT NULL DEFAULT 301,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SeoRedirect_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "SeoSetting" (
  "id" TEXT NOT NULL,
  "gymId" TEXT,
  "scopeKey" TEXT NOT NULL DEFAULT 'global',
  "robotsTxt" TEXT NOT NULL DEFAULT E'User-agent: *\nAllow: /\nDisallow: /admin/\nDisallow: /api/',
  "sitemapEnabled" BOOLEAN NOT NULL DEFAULT true,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "SeoSetting_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "SeoPage_scopeSlug_key" ON "SeoPage"("scopeSlug");
CREATE INDEX "SeoPage_gymId_published_updatedAt_idx" ON "SeoPage"("gymId", "published", "updatedAt");
CREATE UNIQUE INDEX "SeoOpenGraph_pageId_key" ON "SeoOpenGraph"("pageId");
CREATE UNIQUE INDEX "SeoTwitter_pageId_key" ON "SeoTwitter"("pageId");
CREATE INDEX "SeoSchema_pageId_type_idx" ON "SeoSchema"("pageId", "type");
CREATE INDEX "SeoImage_pageId_updatedAt_idx" ON "SeoImage"("pageId", "updatedAt");
CREATE UNIQUE INDEX "SeoRedirect_gymId_source_key" ON "SeoRedirect"("gymId", "source");
CREATE UNIQUE INDEX "SeoSetting_gymId_key" ON "SeoSetting"("gymId");
CREATE UNIQUE INDEX "SeoSetting_scopeKey_key" ON "SeoSetting"("scopeKey");
ALTER TABLE "SeoPage" ADD CONSTRAINT "SeoPage_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SeoOpenGraph" ADD CONSTRAINT "SeoOpenGraph_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "SeoPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SeoTwitter" ADD CONSTRAINT "SeoTwitter_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "SeoPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SeoSchema" ADD CONSTRAINT "SeoSchema_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "SeoPage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SeoImage" ADD CONSTRAINT "SeoImage_pageId_fkey" FOREIGN KEY ("pageId") REFERENCES "SeoPage"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "SeoRedirect" ADD CONSTRAINT "SeoRedirect_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SeoSetting" ADD CONSTRAINT "SeoSetting_gymId_fkey" FOREIGN KEY ("gymId") REFERENCES "Gym"("id") ON DELETE CASCADE ON UPDATE CASCADE;
