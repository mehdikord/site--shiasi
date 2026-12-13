import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { defaultSettings, settingsSchemas, type Settings, type SettingsGroup } from "@/lib/settings-schema";
import { db } from "./db";

export const SETTINGS_TAG = "settings";

/** Reads every settings group, merged over defaults and validated (cached). */
export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("days");
  return readSettingsUncached();
}

export async function readSettingsUncached(): Promise<Settings> {
  const rows = await db.setting.findMany({ where: { key: { in: Object.keys(settingsSchemas) } } });
  const out = structuredClone(defaultSettings) as Settings;
  for (const row of rows) {
    const group = row.key as SettingsGroup;
    const merged = { ...(defaultSettings[group] as object), ...((row.value as object) ?? {}) };
    const parsed = settingsSchemas[group].safeParse(merged);
    if (parsed.success) (out as Record<string, unknown>)[group] = parsed.data;
  }
  return out;
}

export async function saveSettingsGroup<K extends SettingsGroup>(group: K, value: Settings[K]) {
  await db.setting.upsert({
    where: { key: group },
    create: { key: group, value: value as object },
    update: { value: value as object },
  });
}
