/**
 * Database seeder.
 *
 *   npm run db:seed
 *
 *  1. Creates the default administrator (idempotent):
 *       name: Admin · phone: 09120000000 · password: admin123
 *     ⚠ Change this password right after the first login in production.
 *  2. Imports the site's initial content (courses, articles, services, résumé,
 *     testimonials) and uploads their images to the media library — only when
 *     the corresponding tables are still empty.
 */
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import { hash } from "@node-rs/argon2";
import { imageSize } from "image-size";
import { PrismaClient, type CourseFormat, type CourseLevel } from "../src/generated/prisma/client";
import { jalaliToGregorian, JALALI_MONTHS } from "../src/lib/jalali-convert";
import { articles } from "./seed-data/articles";
import { courseCategories, courses } from "./seed-data/courses";
import { services } from "./seed-data/services";
import { credentials, education, honors, stats, testimonials, timeline } from "./seed-data/about";

const db = new PrismaClient({
  adapter: new PrismaMariaDb({
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: Number(process.env.DB_PORT ?? 3306),
    user: process.env.DB_USERNAME ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_DATABASE ?? "shiasi",
    allowPublicKeyRetrieval: true,
    // Must match src/lib/server/db.ts: TIMESTAMP columns hold UTC.
    timezone: "Z",
  }),
});

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION,
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY!, secretAccessKey: process.env.S3_SECRET_KEY! },
  requestChecksumCalculation: "WHEN_REQUIRED",
});

const ARGON = { memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;
const fa2en = (s: string) => s.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

// ─── 1. Admin ───────────────────────────────────────────────────────────────
async function seedAdmin() {
  const phone = "09120000000";
  const existing = await db.admin.findUnique({ where: { phone } });
  if (existing) return console.log("• Admin already exists:", phone);
  await db.admin.create({ data: { name: "Admin", phone, password: await hash("admin123", ARGON) } });
  console.log("✓ Admin created → phone: 09120000000 · password: admin123");
}

// ─── Media helpers ──────────────────────────────────────────────────────────
const folderNames: Record<string, string> = { courses: "دوره‌ها", blog: "بلاگ" };
const folderCache = new Map<string, bigint>();
async function ensureFolder(path: string, name: string): Promise<bigint> {
  if (folderCache.has(path)) return folderCache.get(path)!;
  const parts = path.split("/");
  let parentId: bigint | null = null;
  let current = "";
  for (let i = 0; i < parts.length; i++) {
    current = current ? `${current}/${parts[i]}` : parts[i];
    const found: { id: bigint } | null = await db.mediaFolder.findUnique({ where: { path: current }, select: { id: true } });
    const isLeaf = i === parts.length - 1;
    const created: { id: bigint } =
      found ?? (await db.mediaFolder.create({ data: { name: isLeaf ? name : (folderNames[current] ?? parts[i]), slug: parts[i], path: current, parentId }, select: { id: true } }));
    parentId = created.id;
  }
  folderCache.set(path, parentId!);
  return parentId!;
}

const mediaCache = new Map<string, bigint>();
async function importImage(publicPath: string, folderPath: string, folderName: string, alt?: string): Promise<bigint> {
  const fileName = publicPath.split("/").pop()!;
  const path = `${folderPath}/${fileName}`;
  if (mediaCache.has(path)) return mediaCache.get(path)!;
  const found = await db.media.findUnique({ where: { path } });
  if (found) {
    mediaCache.set(path, found.id);
    return found.id;
  }
  const buffer = await readFile(join(process.cwd(), "public", publicPath));
  const dim = imageSize(buffer);
  const storageKey = `public/${path}`;
  await new Upload({
    client: s3,
    params: { Bucket: process.env.S3_BUCKET!, Key: storageKey, Body: buffer, ContentType: "image/jpeg", ACL: "private" },
  }).done();
  const folderId = await ensureFolder(folderPath, folderName);
  const media = await db.media.create({
    data: {
      folderId,
      path,
      storageKey,
      fileName,
      originalName: fileName,
      mimeType: "image/jpeg",
      extension: "jpg",
      kind: "image",
      size: BigInt(buffer.byteLength),
      width: dim.width ?? null,
      height: dim.height ?? null,
      alt: alt ?? null,
    },
  });
  mediaCache.set(path, media.id);
  process.stdout.write(".");
  return media.id;
}

// ─── 2. Content ─────────────────────────────────────────────────────────────
const levelMap: Record<string, CourseLevel> = { مقدماتی: "beginner", متوسط: "intermediate", پیشرفته: "advanced" };
const formatMap: Record<string, CourseFormat> = { ویدیویی: "video", "آنلاین زنده": "live_online", حضوری: "in_person" };
const articleCategorySlugs: Record<string, string> = {
  اضطراب: "anxiety",
  "سبک زندگی": "lifestyle",
  "رشد فردی": "self-growth",
  روابط: "relationships",
  "ذهن‌آگاهی": "mindfulness",
  "کودک و خانواده": "child-family",
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function jalaliStringToDate(s: string): Date {
  const [d, monthName, y] = s.split(" ");
  const [gy, gm, gd] = jalaliToGregorian(Number(fa2en(y)), JALALI_MONTHS.indexOf(monthName) + 1, Number(fa2en(d)));
  return new Date(Date.UTC(gy, gm - 1, gd, 6, 30));
}

async function seedCourses() {
  if (await db.course.count()) return console.log("• Courses already seeded");
  const catIds = new Map<string, bigint>();
  for (const [i, c] of courseCategories.entries()) {
    const row = await db.courseCategory.upsert({ where: { slug: c.slug }, create: { name: c.label, slug: c.slug, sortOrder: i }, update: {} });
    catIds.set(c.slug, row.id);
  }
  for (const c of courses) {
    const coverId = await importImage(c.image, "courses/covers", "کاور دوره‌ها", c.title);
    await db.course.create({
      data: {
        categoryId: catIds.get(c.category)!,
        title: c.title,
        slug: c.slug,
        shortDescription: c.subtitle,
        description: `<p>${esc(c.description)}</p>`,
        coverId,
        price: c.price,
        salePrice: c.salePrice ?? null,
        level: levelMap[c.level],
        format: formatMap[c.format],
        outcomes: c.outcomes,
        audience: c.audience,
        isFeatured: !!c.popular,
        isActive: true,
        publishedAt: new Date(c.publishedAt),
        seoDescription: c.subtitle,
        chapters: {
          create: c.syllabus.map((s, si) => ({
            title: s.title,
            sortOrder: si,
            lessons: {
              create: s.lessons.map((l, li) => ({
                title: l.title,
                sortOrder: li,
                isFreePreview: si === 0 && li === 0,
                durationSeconds: Number(fa2en(l.duration).replace(/\D/g, "")) * 60,
              })),
            },
          })),
        },
      },
    });
  }
  console.log(`\n✓ ${courses.length} courses imported`);
}

async function seedArticles() {
  if (await db.article.count()) return console.log("• Articles already seeded");
  const catIds = new Map<string, bigint>();
  let i = 0;
  for (const name of new Set(articles.map((a) => a.category))) {
    const slug = articleCategorySlugs[name] ?? `category-${i}`;
    const row = await db.articleCategory.upsert({ where: { slug }, create: { name, slug, sortOrder: i++ }, update: {} });
    catIds.set(name, row.id);
  }
  for (const a of articles) {
    const coverId = await importImage(a.image, "blog/covers", "کاور مقالات", a.title);
    const used = new Set<string>();
    const html = a.body
      .map((b) => {
        switch (b.type) {
          case "h2": {
            let id = b.text.replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 60);
            while (used.has(id)) id += "-2";
            used.add(id);
            return `<h2 id="${id}">${esc(b.text)}</h2>`;
          }
          case "ul":
            return `<ul>${b.items.map((x) => `<li><p>${esc(x)}</p></li>`).join("")}</ul>`;
          case "quote":
            return `<blockquote><p>${esc(b.text)}</p></blockquote>`;
          default:
            return `<p>${esc(b.text)}</p>`;
        }
      })
      .join("");
    await db.article.create({
      data: {
        categoryId: catIds.get(a.category)!,
        title: a.title,
        slug: a.slug,
        excerpt: a.excerpt,
        content: html,
        coverId,
        authorName: a.author,
        readingMinutes: Number(fa2en(a.readTime).replace(/\D/g, "")) || 5,
        status: "published",
        isFeatured: !!a.featured,
        publishedAt: jalaliStringToDate(a.date),
        seoDescription: a.excerpt,
      },
    });
  }
  console.log(`\n✓ ${articles.length} articles imported`);
}

async function seedServices() {
  if (await db.service.count()) return console.log("• Services already seeded");
  for (const [i, s] of services.entries()) {
    const imageId = await importImage(s.image, "services", "خدمات", s.title);
    await db.service.create({
      data: {
        title: s.title,
        slug: s.slug,
        shortDescription: s.short,
        description: s.description,
        imageId,
        icon: s.icon,
        features: s.features,
        duration: s.duration,
        inPerson: s.modes.includes("حضوری"),
        online: s.modes.includes("آنلاین"),
        ctaTarget: s.slug === "training-courses" ? "courses" : "booking",
        sortOrder: i,
      },
    });
  }
  console.log(`\n✓ ${services.length} services imported`);
}

async function seedAbout() {
  if (!(await db.testimonial.count())) {
    for (const [i, t] of testimonials.entries()) {
      const avatarId = await importImage(t.avatar, "testimonials", "نظرات مراجعان", t.name);
      await db.testimonial.create({ data: { name: t.name, role: t.role, avatarId, content: t.text, rating: t.rating, sortOrder: i } });
    }
    console.log(`\n✓ ${testimonials.length} testimonials imported`);
  }
  if (!(await db.education.count())) {
    await db.education.createMany({ data: education.map((e, i) => ({ year: e.year, title: e.title, place: e.place, sortOrder: i })) });
  }
  if (!(await db.experience.count())) {
    await db.experience.createMany({ data: timeline.map((t, i) => ({ period: t.year, title: t.title, description: t.text, sortOrder: i })) });
  }
  if (!(await db.credential.count())) {
    await db.credential.createMany({ data: credentials.map((c, i) => ({ title: c.title, detail: c.detail, icon: c.icon, sortOrder: i })) });
  }
  if (!(await db.honor.count())) {
    await db.honor.createMany({ data: honors.map((h, i) => ({ year: h.year, title: h.title, sortOrder: i })) });
  }
  if (!(await db.siteStat.count())) {
    await db.siteStat.createMany({ data: stats.map((s, i) => ({ value: s.value, suffix: s.suffix || null, label: s.label, sortOrder: i })) });
  }
  console.log("✓ Résumé, credentials, honors & stats ready");
}

async function main() {
  await seedAdmin();
  if (process.env.SEED_CONTENT !== "0") {
    await seedCourses();
    await seedArticles();
    await seedServices();
    await seedAbout();
  }
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
