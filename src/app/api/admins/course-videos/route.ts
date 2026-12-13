import { z } from "zod";
import { UserFacingError } from "@/lib/server/action";
import { initVideoUpload } from "@/lib/server/course-video-service";
import { adminRoute, json, readJson } from "@/lib/server/route";

const schema = z.object({
  courseId: z.number().int().positive(),
  lessonId: z.number().int().positive(),
  name: z.string().min(1).max(255),
  size: z.number().int().positive(),
  lastModified: z.number().int().nonnegative(),
});

/** Starts (or resumes) a direct-to-storage multipart upload for a lesson video. */
export const POST = adminRoute(
  "course-video-init",
  async (request, admin) => {
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) throw new UserFacingError("اطلاعات فایل نامعتبر است.");
    const { courseId, lessonId, ...rest } = parsed.data;
    return json(await initVideoUpload({ courseId: BigInt(courseId), lessonId: BigInt(lessonId), adminId: admin.id, ...rest }));
  },
  { limit: 60 }
);
