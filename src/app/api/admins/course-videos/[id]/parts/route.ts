import { z } from "zod";
import { UserFacingError } from "@/lib/server/action";
import { signVideoParts, touchUpload } from "@/lib/server/course-video-service";
import { adminRoute, idParam, json, readJson } from "@/lib/server/route";

const schema = z.object({ parts: z.array(z.number().int().positive()).min(1).max(50) });

/** Presigned PUT URLs (1h) for the requested part numbers. */
export const POST = adminRoute("course-video-parts", async (request, _admin, { params }: RouteContext<"/api/admins/course-videos/[id]/parts">) => {
  const id = idParam((await params).id);
  const parsed = schema.safeParse(await readJson(request));
  if (!parsed.success) throw new UserFacingError("درخواست نامعتبر است.");
  const res = await signVideoParts(id, parsed.data.parts);
  void touchUpload(id);
  return json(res);
});
