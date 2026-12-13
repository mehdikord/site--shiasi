import { z } from "zod";
import { TAGS } from "@/lib/cache-tags";
import { revalidateTag } from "next/cache";
import { UserFacingError } from "@/lib/server/action";
import { completeVideoUpload } from "@/lib/server/course-video-service";
import { adminRoute, idParam, json, readJson } from "@/lib/server/route";

export const maxDuration = 300;

const schema = z.object({ lessonId: z.number().int().positive(), durationSeconds: z.number().nonnegative().nullable() });

export const POST = adminRoute(
  "course-video-complete",
  async (request, _admin, { params }: RouteContext<"/api/admins/course-videos/[id]/complete">) => {
    const id = idParam((await params).id);
    const parsed = schema.safeParse(await readJson(request));
    if (!parsed.success) throw new UserFacingError("درخواست نامعتبر است.");
    const video = await completeVideoUpload(id, BigInt(parsed.data.lessonId), parsed.data.durationSeconds);
    revalidateTag(TAGS.courses, "max");
    return json({ video });
  },
  { limit: 60 }
);
