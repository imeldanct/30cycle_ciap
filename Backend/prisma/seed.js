/* eslint-disable no-console */
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { encrypt } = require('../src/utils/encryption');

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('DemoPass123!', 12);
  const creators = [];
  for (let i = 1; i <= 5; i += 1) {
    const u = await prisma.user.upsert({
      where: { email: `demo_creator${i}@ciap.local` },
      update: {},
      create: {
        email: `demo_creator${i}@ciap.local`,
        passwordHash,
        role: 'creator',
        display_name: `Demo Creator ${i}`,
        bio: 'Demo bio for hackathon seed',
        category: i % 2 === 0 ? 'comedy' : 'fashion',
        location: i % 2 === 0 ? 'Lagos' : 'Abuja',
        is_public: true,
      },
    });
    creators.push(u);
    const cp = await prisma.connectedPlatform.upsert({
      where: {
        user_id_platform: { user_id: u.id, platform: 'youtube' },
      },
      update: {},
      create: {
        user_id: u.id,
        platform: 'youtube',
        platform_user_id: `yt_seed_${i}`,
        platform_username: `democreator${i}`,
        access_token: encrypt(`mock-access-seed-${i}`),
        refresh_token: encrypt(`mock-refresh-seed-${i}`),
        token_expires_at: new Date(Date.now() + 86400000),
        scopes: ['mock'],
      },
    });
    await prisma.platformMetric.create({
      data: {
        user_id: u.id,
        platform_id: cp.id,
        platform: 'youtube',
        followers: BigInt(5000 * i),
        total_views: BigInt(100000 * i),
        total_posts: 20 + i,
        avg_engagement_rate: 3 + i * 0.1,
        growth_rate: 2 + i * 0.2,
        post_frequency: 4,
        snapshot_date: new Date(),
      },
    });
    await prisma.contentItem.create({
      data: {
        user_id: u.id,
        platform_id: cp.id,
        platform: 'youtube',
        external_content_id: `seed_vid_${i}`,
        content_type: 'video',
        title: `Seed video ${i}`,
        views: BigInt(10000 * i),
        likes: 500 * i,
        comments: 50 * i,
        shares: 10 * i,
        engagement_rate: 4.5,
        published_at: new Date(),
      },
    });
    await prisma.influenceScore.create({
      data: {
        user_id: u.id,
        total_score: 60 + i,
        engagement_component: 55,
        growth_component: 60,
        consistency_component: 65,
        audience_quality_component: 70,
        metadata: { seed: true },
      },
    });
  }

  for (let j = 1; j <= 2; j += 1) {
    await prisma.user.upsert({
      where: { email: `demo_sme${j}@ciap.local` },
      update: {},
      create: {
        email: `demo_sme${j}@ciap.local`,
        passwordHash,
        role: 'sme',
        display_name: `Demo SME ${j}`,
        location: 'Lagos',
      },
    });
  }

  await prisma.user.upsert({
    where: { email: 'admin@ciap.local' },
    update: {},
    create: {
      email: 'admin@ciap.local',
      passwordHash,
      role: 'admin',
      display_name: 'CIAP Admin',
    },
  });

  console.log('Seed complete: 5 creators, 2 SMEs, 1 admin. Password: DemoPass123!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
