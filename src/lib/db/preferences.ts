import { db } from "./index";
import type { UserPreferences } from "@/types/preferences";
import { DEFAULT_PREFERENCES } from "@/types/preferences";

export async function getPreferences(): Promise<UserPreferences> {
  const prefs = await db.preferences.get("default");
  return prefs || { ...DEFAULT_PREFERENCES };
}

export async function savePreferences(
  prefs: UserPreferences
): Promise<void> {
  prefs.updatedAt = new Date().toISOString().split("T")[0];
  await db.preferences.put(prefs);
}

export async function updatePreferences(
  updates: Partial<UserPreferences["preferences"]>
): Promise<void> {
  const current = await getPreferences();
  Object.assign(current.preferences, updates);
  await savePreferences(current);
}
