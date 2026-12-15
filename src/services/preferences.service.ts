import { api, extractApiError, ServiceResult } from "@/services/api";
import { UserPreferences } from "@/types";

export async function patchPreferences(prefs: UserPreferences): Promise<ServiceResult> {
  try {
    await api.patch("/v1/interaction/preferences", prefs);
    return { ok: true };
  } catch (err) {
    console.error("Помилка оновлення налаштувань:", err);
    return { ok: false, error: extractApiError(err, "Помилка при оновленні налаштувань") };
  }
}
