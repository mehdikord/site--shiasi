"use server";

import type { ActionResult } from "@/lib/action";
import { TAGS } from "@/lib/cache-tags";
import { adminAction, invalid, invalidate, UserFacingError } from "@/lib/server/action";
import { saveSettingsGroup } from "@/lib/server/settings";
import { settingsSchemas, type Settings, type SettingsGroup } from "@/lib/settings-schema";

export async function saveSettingsAction<K extends SettingsGroup>(group: K, value: Settings[K]): Promise<ActionResult> {
  return adminAction(async () => {
    if (!Object.hasOwn(settingsSchemas, group)) throw new UserFacingError("بخش تنظیمات نامعتبر است.");
    const parsed = settingsSchemas[group].safeParse(value);
    if (!parsed.success) return invalid(parsed.error);
    let data = parsed.data as Settings[K];
    if (group === "booking") {
      const b = data as Settings["booking"];
      data = { ...b, slots: [...new Set(b.slots)].sort(), closedWeekdays: [...new Set(b.closedWeekdays)].sort() } as Settings[K];
    }
    await saveSettingsGroup(group, data);
    invalidate(TAGS.settings);
    return { ok: true, message: "تنظیمات ذخیره شد." };
  });
}
