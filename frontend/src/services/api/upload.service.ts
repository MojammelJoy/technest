import api from "@/services/axiosInstance";
import { env } from "@/config/env";

interface UploadAvatarResponse {
  data: { user: { avatar?: string } };
}

export const uploadService = {
  /** Returns the new avatar URL. In mock mode, the caller is expected to
   * have already produced a local preview (e.g. a data URL via
   * FileReader) — this only ever hits the network in real-API mode. */
  async uploadAvatar(file: File): Promise<string> {
    if (env.USE_MOCK_DATA) {
      throw new Error("uploadAvatar should not be called while VITE_USE_MOCK_DATA=true");
    }
    const formData = new FormData();
    formData.append("avatar", file);
    const response = await api.post<UploadAvatarResponse>("/uploads/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    const avatar = response.data.data.user.avatar;
    if (!avatar) throw new Error("Upload succeeded but no avatar URL was returned.");
    return avatar;
  },

  async removeAvatar(): Promise<void> {
    if (env.USE_MOCK_DATA) return;
    await api.delete("/uploads/avatar");
  },
};
