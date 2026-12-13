/**
 * Prepares the object-storage bucket for the application:
 *   • verifies the credentials and bucket access
 *   • keeps the bucket private (files are served/streamed through the app)
 *   • configures CORS so the admin panel can upload large course videos
 *     directly to the bucket with presigned multipart URLs
 *
 *   npm run storage:setup
 */
import "dotenv/config";
import {
  CreateBucketCommand,
  GetBucketCorsCommand,
  HeadBucketCommand,
  PutBucketAclCommand,
  PutBucketCorsCommand,
  S3Client,
} from "@aws-sdk/client-s3";

const required = ["S3_ENDPOINT", "S3_REGION", "S3_BUCKET", "S3_ACCESS_KEY", "S3_SECRET_KEY", "APP_URL"] as const;
for (const k of required) {
  if (!process.env[k]) throw new Error(`Missing env ${k}`);
}

const client = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION,
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY!, secretAccessKey: process.env.S3_SECRET_KEY! },
});
const Bucket = process.env.S3_BUCKET!;

async function main() {
  try {
    await client.send(new HeadBucketCommand({ Bucket }));
    console.log(`✓ Bucket "${Bucket}" is reachable`);
  } catch (e) {
    if ((e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode !== 404) throw e;
    await client.send(new CreateBucketCommand({ Bucket, ACL: "private" }));
    console.log(`✓ Bucket "${Bucket}" created (private)`);
  }

  try {
    await client.send(new PutBucketAclCommand({ Bucket, ACL: "private" }));
    console.log("✓ Bucket ACL set to private");
  } catch (e) {
    console.warn("! Could not set bucket ACL:", (e as Error).message);
  }

  const origins = new Set<string>([new URL(process.env.APP_URL!).origin, "http://localhost:3000"]);
  for (const extra of (process.env.S3_CORS_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean)) {
    origins.add(extra);
  }

  await client.send(
    new PutBucketCorsCommand({
      Bucket,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: [...origins],
            AllowedMethods: ["PUT", "GET", "HEAD"],
            AllowedHeaders: ["*"],
            ExposeHeaders: ["ETag"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    })
  );
  const cors = await client.send(new GetBucketCorsCommand({ Bucket }));
  console.log("✓ CORS configured:", JSON.stringify(cors.CORSRules));
}

main().catch((e) => {
  console.error("✗ Storage setup failed:", e);
  process.exit(1);
});
