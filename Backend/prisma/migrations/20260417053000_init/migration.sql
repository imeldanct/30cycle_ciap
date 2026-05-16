-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('creator', 'sme', 'admin');

-- CreateEnum
CREATE TYPE "Platform" AS ENUM ('youtube', 'instagram', 'tiktok', 'spotify', 'twitter', 'facebook');

-- CreateEnum
CREATE TYPE "ContentType" AS ENUM ('video', 'reel', 'post', 'story', 'short', 'track');

-- CreateEnum
CREATE TYPE "CampaignGoal" AS ENUM ('brand_awareness', 'engagement', 'sales');

-- CreateEnum
CREATE TYPE "CampaignStatus" AS ENUM ('draft', 'active', 'completed', 'cancelled');

-- CreateEnum
CREATE TYPE "CampaignCreatorStatus" AS ENUM ('invited', 'accepted', 'active', 'completed', 'declined');

-- CreateEnum
CREATE TYPE "IngestionJobStatus" AS ENUM ('success', 'partial', 'failed');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" VARCHAR(255) NOT NULL,
    "role" "UserRole" NOT NULL,
    "display_name" VARCHAR(100),
    "bio" TEXT,
    "category" VARCHAR(50),
    "location" VARCHAR(100),
    "is_public" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "connected_platforms" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "platform" "Platform" NOT NULL,
    "platform_user_id" VARCHAR(255) NOT NULL,
    "platform_username" VARCHAR(255),
    "access_token" TEXT NOT NULL,
    "refresh_token" TEXT,
    "token_expires_at" TIMESTAMPTZ(6),
    "scopes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "last_synced_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "connected_platforms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_items" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "platform_id" UUID NOT NULL,
    "platform" "Platform" NOT NULL,
    "external_content_id" VARCHAR(255) NOT NULL,
    "content_type" "ContentType" NOT NULL,
    "title" TEXT,
    "url" TEXT,
    "thumbnail_url" TEXT,
    "published_at" TIMESTAMPTZ(6),
    "duration_seconds" INTEGER,
    "views" BIGINT NOT NULL DEFAULT 0,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "comments" INTEGER NOT NULL DEFAULT 0,
    "shares" INTEGER NOT NULL DEFAULT 0,
    "watch_time_seconds" BIGINT,
    "engagement_rate" DECIMAL(5,2),
    "sentiment_score" DECIMAL(4,3),
    "platform_metadata" JSONB,
    "fetched_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "platform_metrics" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "platform_id" UUID NOT NULL,
    "platform" "Platform" NOT NULL,
    "followers" BIGINT NOT NULL DEFAULT 0,
    "following" INTEGER,
    "total_views" BIGINT NOT NULL DEFAULT 0,
    "total_posts" INTEGER NOT NULL DEFAULT 0,
    "avg_engagement_rate" DECIMAL(5,2),
    "growth_rate" DECIMAL(6,3),
    "post_frequency" DECIMAL(5,2),
    "snapshot_date" DATE NOT NULL,
    "recorded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "platform_metrics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audience_snapshots" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "platform_id" UUID NOT NULL,
    "age_distribution" JSONB,
    "location_distribution" JSONB,
    "gender_distribution" JSONB,
    "interest_tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "snapshot_date" DATE NOT NULL,
    "recorded_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audience_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "influence_scores" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "total_score" DECIMAL(6,3) NOT NULL,
    "engagement_component" DECIMAL(6,3) NOT NULL,
    "growth_component" DECIMAL(6,3) NOT NULL,
    "consistency_component" DECIMAL(6,3) NOT NULL,
    "audience_quality_component" DECIMAL(6,3) NOT NULL,
    "computed_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" JSONB,

    CONSTRAINT "influence_scores_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaigns" (
    "id" UUID NOT NULL,
    "sme_user_id" UUID NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "goal" "CampaignGoal" NOT NULL,
    "budget" DECIMAL(15,2),
    "start_date" DATE,
    "end_date" DATE,
    "status" "CampaignStatus" NOT NULL DEFAULT 'draft',
    "total_clicks" BIGINT NOT NULL DEFAULT 0,
    "total_conversions" BIGINT NOT NULL DEFAULT 0,
    "estimated_revenue" DECIMAL(15,2),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "campaign_creators" (
    "id" UUID NOT NULL,
    "campaign_id" UUID NOT NULL,
    "creator_user_id" UUID NOT NULL,
    "status" "CampaignCreatorStatus" NOT NULL DEFAULT 'invited',
    "views_attributed" BIGINT NOT NULL DEFAULT 0,
    "clicks_attributed" BIGINT NOT NULL DEFAULT 0,
    "conversions_attributed" BIGINT NOT NULL DEFAULT 0,
    "joined_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "campaign_creators_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestion_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "platform" "Platform" NOT NULL,
    "status" "IngestionJobStatus" NOT NULL,
    "records_fetched" INTEGER NOT NULL DEFAULT 0,
    "error_message" TEXT,
    "started_at" TIMESTAMPTZ(6) NOT NULL,
    "completed_at" TIMESTAMPTZ(6),

    CONSTRAINT "ingestion_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_is_public_idx" ON "users"("is_public");

-- CreateIndex
CREATE INDEX "connected_platforms_user_id_idx" ON "connected_platforms"("user_id");

-- CreateIndex
CREATE INDEX "connected_platforms_platform_idx" ON "connected_platforms"("platform");

-- CreateIndex
CREATE UNIQUE INDEX "connected_platforms_user_id_platform_key" ON "connected_platforms"("user_id", "platform");

-- CreateIndex
CREATE INDEX "content_items_user_id_idx" ON "content_items"("user_id");

-- CreateIndex
CREATE INDEX "content_items_platform_idx" ON "content_items"("platform");

-- CreateIndex
CREATE INDEX "content_items_published_at_idx" ON "content_items"("published_at");

-- CreateIndex
CREATE UNIQUE INDEX "content_items_platform_external_content_id_key" ON "content_items"("platform", "external_content_id");

-- CreateIndex
CREATE INDEX "platform_metrics_user_id_idx" ON "platform_metrics"("user_id");

-- CreateIndex
CREATE INDEX "platform_metrics_platform_idx" ON "platform_metrics"("platform");

-- CreateIndex
CREATE INDEX "platform_metrics_snapshot_date_idx" ON "platform_metrics"("snapshot_date");

-- CreateIndex
CREATE INDEX "audience_snapshots_user_id_idx" ON "audience_snapshots"("user_id");

-- CreateIndex
CREATE INDEX "audience_snapshots_platform_id_idx" ON "audience_snapshots"("platform_id");

-- CreateIndex
CREATE INDEX "audience_snapshots_snapshot_date_idx" ON "audience_snapshots"("snapshot_date");

-- CreateIndex
CREATE INDEX "influence_scores_user_id_idx" ON "influence_scores"("user_id");

-- CreateIndex
CREATE INDEX "influence_scores_computed_at_idx" ON "influence_scores"("computed_at");

-- CreateIndex
CREATE INDEX "influence_scores_total_score_idx" ON "influence_scores"("total_score");

-- CreateIndex
CREATE INDEX "campaigns_sme_user_id_idx" ON "campaigns"("sme_user_id");

-- CreateIndex
CREATE INDEX "campaigns_status_idx" ON "campaigns"("status");

-- CreateIndex
CREATE INDEX "campaign_creators_campaign_id_idx" ON "campaign_creators"("campaign_id");

-- CreateIndex
CREATE INDEX "campaign_creators_creator_user_id_idx" ON "campaign_creators"("creator_user_id");

-- CreateIndex
CREATE UNIQUE INDEX "campaign_creators_campaign_id_creator_user_id_key" ON "campaign_creators"("campaign_id", "creator_user_id");

-- CreateIndex
CREATE INDEX "ingestion_logs_user_id_idx" ON "ingestion_logs"("user_id");

-- CreateIndex
CREATE INDEX "ingestion_logs_platform_idx" ON "ingestion_logs"("platform");

-- AddForeignKey
ALTER TABLE "connected_platforms" ADD CONSTRAINT "connected_platforms_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_items" ADD CONSTRAINT "content_items_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "content_items" ADD CONSTRAINT "content_items_platform_id_fkey" FOREIGN KEY ("platform_id") REFERENCES "connected_platforms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_metrics" ADD CONSTRAINT "platform_metrics_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "platform_metrics" ADD CONSTRAINT "platform_metrics_platform_id_fkey" FOREIGN KEY ("platform_id") REFERENCES "connected_platforms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audience_snapshots" ADD CONSTRAINT "audience_snapshots_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audience_snapshots" ADD CONSTRAINT "audience_snapshots_platform_id_fkey" FOREIGN KEY ("platform_id") REFERENCES "connected_platforms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "influence_scores" ADD CONSTRAINT "influence_scores_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_sme_user_id_fkey" FOREIGN KEY ("sme_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_creators" ADD CONSTRAINT "campaign_creators_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "campaigns"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "campaign_creators" ADD CONSTRAINT "campaign_creators_creator_user_id_fkey" FOREIGN KEY ("creator_user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestion_logs" ADD CONSTRAINT "ingestion_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

