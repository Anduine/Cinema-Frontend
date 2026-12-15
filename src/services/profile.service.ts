import api, { extractApiError, ServiceResult } from "./api";
import { UpdateProfileInput } from "@/types/requests/UpdateProfileInput";
import { UserProfileResponse } from "@/types/responses";

export async function getProfile(username: string): Promise<UserProfileResponse | null> {
  console.log("getProfile username:", username);
  try {
    const res = await api.get(`/v1/interaction/users/${username}/profile`);
    return res.data;
  } catch (err) {
    console.error("Помилка при отриманні профілю:", err);
    return null;
  }
}

export async function getMyProfile(): Promise<UserProfileResponse | null> {
  try {
    const res = await api.get("/v1/interaction/my-profile");
    return res.data;
  } catch (err) {
    console.error("Помилка при отриманні профілю:", err);
    return null;
  }
}

export async function updateProfile(data: UpdateProfileInput): Promise<ServiceResult> {
  try {
    await api.put("/v1/interaction/my-profile", data);
    return { ok: true };
  } catch (err) {
    console.error("Помилка оновлення профілю:", err);
    return { ok: false, error: extractApiError(err, "Не вдалося оновити профіль") };
  }
}

export async function uploadAvatar(file: File): Promise<ServiceResult<string>> {
  try {
    const formData = new FormData();
    formData.append("avatar", file);

    const res = await api.put<{ data: string }>("/v1/interaction/my-profile/avatar", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return { ok: true, data: res.data.data };
  } catch (err) {
    console.error("Помилка завантаження аватара:", err);
    return { ok: false, error: extractApiError(err, "Помилка при завантаженні аватара") };
  }
}

export async function deleteAvatar(): Promise<ServiceResult> {
  try {
    await api.delete("/v1/interaction/my-profile/avatar");
    return { ok: true };
  } catch (err) {
    console.error("Помилка видалення аватара:", err);
    return { ok: false, error: extractApiError(err, "Помилка при видалені аватара") };
  }
}
