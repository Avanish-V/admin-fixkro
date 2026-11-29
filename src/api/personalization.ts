import { apiClient } from "./apiClient";

export interface Banner {
  id: number;
  imageUrl: string;
  title?: string;
  linkUrl?: string;
  isActive: boolean;
  displayOrder: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SaveBannerRequest {
  imageUrl: string;
  title?: string;
  linkUrl?: string;
  isActive?: boolean;
  displayOrder?: number;
}

export interface HomeCategory {
  categoryId: number;
  title: string;
  image: string;
  iconType?: string;
  iconValue?: string;
  themeColor?: string;
  status?: string;
}

export interface HomeResponse {
  banner: string;
  categories: HomeCategory[];
}

export const personalizationApi = {
  // Get currently active banner
  getActiveBanner: async (): Promise<Banner | null> => {
    try {
      const response = await apiClient.get("/admin/personalization/banner");
      if (response.ok && response.data?.success) {
        return response.data.data;
      }
      return null;
    } catch {
      return null;
    }
  },

  // Get all banners
  getAllBanners: async (): Promise<Banner[]> => {
    try {
      const response = await apiClient.get("/admin/personalization/banners");
      if (response.ok && response.data?.success) {
        return response.data.data || [];
      }
      return [];
    } catch {
      return [];
    }
  },

  // Save / create new banner
  saveBanner: async (data: SaveBannerRequest): Promise<Banner> => {
    const response = await apiClient.post("/admin/personalization/banner", data);
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || response.data?.message || "Failed to save banner");
    }
    return response.data.data;
  },

  // Toggle banner active status
  toggleBannerStatus: async (id: number, active: boolean): Promise<Banner> => {
    const response = await apiClient.patch(`/admin/personalization/banner/${id}/status?active=${active}`, {});
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || "Failed to update banner status");
    }
    return response.data.data;
  },

  // Delete banner
  deleteBanner: async (id: number): Promise<void> => {
    const response = await apiClient.delete(`/admin/personalization/banner/${id}`);
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || "Failed to delete banner");
    }
  },

  // Fetch full home data preview (banner + categories)
  getHomePreview: async (): Promise<HomeResponse> => {
    try {
      const response = await apiClient.get("/admin/personalization/home-preview");
      if (response.ok && response.data?.success) {
        return response.data.data;
      }
    } catch {
      // fallback to public home endpoint if needed
    }
    const publicResponse = await apiClient.get("/home");
    if (publicResponse.ok) {
      // /home directly returns HomeResponse
      return publicResponse.data?.data || publicResponse.data;
    }
    throw new Error("Failed to fetch home preview");
  }
};
