import { revalidateTag } from "next/cache";
import { TAGS } from "@/lib/cache-tags";
import { deleteCourseVideo } from "@/lib/server/course-video-service";
import { adminRoute, idParam, json } from "@/lib/server/route";

/** Cancels a pending upload or deletes a stored video (and detaches it). */
export const DELETE = adminRoute("course-video-delete", async (_request, _admin, { params }: RouteContext<"/api/admins/course-videos/[id]">) => {
  await deleteCourseVideo(idParam((await params).id));
  revalidateTag(TAGS.courses, "max");
  return json({ ok: true });
});
