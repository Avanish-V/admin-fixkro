import { apiClient } from "./apiClient";

export interface ServiceArea {
  id: number;
  pincode: string;
  locality: string;
  cityName: string;
  state: string;
  cityId?: number | null;
  isActive: boolean;
  deliveryNote?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceAreaRequest {
  pincode: string;
  locality: string;
  cityName: string;
  state: string;
  cityId?: number | null;
  isActive?: boolean;
  deliveryNote?: string | null;
}

export interface BulkServiceAreaRequest {
  pincode: string;
  cityName: string;
  state: string;
  cityId?: number | null;
  localities: string[];
  deliveryNote?: string | null;
  isActive?: boolean;
}

export interface PincodeAvailabilityResponse {
  isServiceable: boolean;
  pincode: string;
  cityName?: string | null;
  state?: string | null;
  localities: string[];
  deliveryNote?: string | null;
  message: string;
}

export interface ServiceAreaStats {
  totalPincodes: number;
  totalLocalities: number;
  activeLocalities: number;
  totalCities: number;
}

export const serviceAreaApi = {
  // Get all service areas with optional city or active filter
  getAll: async (city?: string, activeOnly?: boolean): Promise<ServiceArea[]> => {
    const params = new URLSearchParams();
    if (city && city !== "all") params.append("city", city);
    if (activeOnly !== undefined) params.append("activeOnly", String(activeOnly));

    const url = `/admin/service-availability${params.toString() ? `?${params.toString()}` : ""}`;
    const response = await apiClient.get(url);
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || response.data?.message || "Failed to fetch service areas");
    }
    return response.data.data || [];
  },

  // Get statistics
  getStats: async (): Promise<ServiceAreaStats> => {
    const response = await apiClient.get("/admin/service-availability/stats");
    if (!response.ok || !response.data?.success) {
      return { totalPincodes: 0, totalLocalities: 0, activeLocalities: 0, totalCities: 0 };
    }
    return response.data.data;
  },

  // Create single area
  create: async (data: ServiceAreaRequest): Promise<ServiceArea> => {
    const response = await apiClient.post("/admin/service-availability", data);
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || response.data?.message || "Failed to create service area");
    }
    return response.data.data;
  },

  // Update area
  update: async (id: number, data: ServiceAreaRequest): Promise<ServiceArea> => {
    const response = await apiClient.put(`/admin/service-availability/${id}`, data);
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || response.data?.message || "Failed to update service area");
    }
    return response.data.data;
  },

  // Toggle active status
  toggleStatus: async (id: number, active: boolean): Promise<ServiceArea> => {
    const response = await apiClient.patch(`/admin/service-availability/${id}/status?active=${active}`, {});
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || response.data?.message || "Failed to toggle status");
    }
    return response.data.data;
  },

  // Delete area
  delete: async (id: number): Promise<void> => {
    const response = await apiClient.delete(`/admin/service-availability/${id}`);
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || response.data?.message || "Failed to delete service area");
    }
  },

  // Bulk create localities for a pincode
  bulkCreate: async (data: BulkServiceAreaRequest): Promise<ServiceArea[]> => {
    const response = await apiClient.post("/admin/service-availability/bulk", data);
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || response.data?.message || "Failed to bulk add localities");
    }
    return response.data.data || [];
  },

  // Test availability for a pincode (public endpoint)
  checkAvailability: async (pincode: string): Promise<PincodeAvailabilityResponse> => {
    const response = await apiClient.get(`/service-availability/check?pincode=${encodeURIComponent(pincode.trim())}`);
    if (!response.ok || !response.data?.success) {
      throw new Error(response.data?.error?.message || response.data?.message || "Failed to check availability");
    }
    return response.data.data;
  }
};
