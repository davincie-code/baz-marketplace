/**
 * API Client for BAZ Marketplace
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/v1';

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, ...init } = options;
  
  const url = new URL(`${API_BASE}${endpoint}`);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.append(key, String(value));
      }
    });
  }
  
  const response = await fetch(url.toString(), {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    credentials: 'include', // Include cookies for session
  });
  
  const data = await response.json();
  
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed') as Error & {
      code?: string;
      details?: unknown;
      status?: number;
    };
    error.code = data.code;
    error.details = data.details;
    error.status = response.status;
    throw error;
  }
  
  return data;
}

export const api = {
  get: <T>(endpoint: string, params?: Record<string, string | number | boolean | undefined>) =>
    request<T>(endpoint, { method: 'GET', params }),
  
  post: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  
  patch: <T>(endpoint: string, body?: unknown) =>
    request<T>(endpoint, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  
  delete: <T>(endpoint: string) =>
    request<T>(endpoint, { method: 'DELETE' }),
};

// Auth-specific API calls
export const authApi = {
  requestOtp: (phone: string, deviceId?: string) =>
    api.post<{ success: boolean; otpId: string; message: string }>('/auth/otp/request', { phone, deviceId }),
  
  verifyOtp: (phone: string, code: string, name?: string, resumeAction?: string, resumeData?: Record<string, unknown>) =>
    api.post<{
      success: boolean;
      user: any;
      accessToken: string;
      refreshToken: string;
      resumeAction?: string;
      resumeData?: Record<string, unknown>;
    }>('/auth/otp/verify', { phone, code, name, resumeAction, resumeData }),
  
  refreshToken: (refreshToken: string) =>
    api.post<{ success: boolean; user: any; accessToken: string; refreshToken: string }>('/auth/refresh', { refreshToken }),
  
  logout: (refreshToken?: string) =>
    api.post<{ success: boolean; message: string }>('/auth/logout', { refreshToken }),
  
  getMe: () =>
    api.get<{ user: any }>('/auth/me'),
};

// Categories API
export const categoriesApi = {
  getAll: () =>
    api.get<{ success: boolean; categories: any[] }>('/categories'),
  
  getBySlug: (slug: string) =>
    api.get<{ success: boolean; category: any }>(`/categories/${slug}`),
};

// Areas API
export const areasApi = {
  getAll: (params?: { kind?: string; parentSlug?: string }) =>
    api.get<{ success: boolean; areas: any[] }>('/areas', params),
  
  getSubCities: () =>
    api.get<{ success: boolean; subCities: any[] }>('/areas/sub-cities'),
  
  getBySlug: (slug: string) =>
    api.get<{ success: boolean; area: any }>(`/areas/${slug}`),
};

// Types for listings
export interface ListingImage {
  id: string;
  key: string;
  width?: number;
  height?: number;
  sortOrder: number;
  url?: string;
}

export interface ListingUser {
  id: string;
  name: string | null;
  avatarUrl: string | null;
  phone: string;
  trustTier: string;
  createdAt: string;
  locale?: string;
}

export interface ListingCategory {
  id: string;
  slug: string;
  nameEn: string;
  nameAm: string;
  icon: string;
}

export interface ListingArea {
  id: string;
  slug: string;
  nameEn: string;
  nameAm: string;
  kind: 'SUBCITY' | 'NEIGHBOURHOOD';
  parentId?: string | null;
}

export interface Listing {
  id: string;
  slug: string;
  userId: string;
  categoryId: string;
  areaId: string;
  title: string;
  description: string;
  priceEtb: number;
  pricePeriod: 'NONE' | 'DAY' | 'MONTH';
  negotiable: boolean;
  condition: 'NEW' | 'USED';
  contactPref: 'CALL' | 'WHATSAPP' | 'TELEGRAM';
  landmark: string | null;
  status: 'DRAFT' | 'PENDING' | 'ACTIVE' | 'SOLD' | 'EXPIRED' | 'REMOVED';
  isDemo: boolean;
  viewCount: number;
  publishedAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: ListingUser;
  images: ListingImage[];
  category: ListingCategory;
  area: ListingArea;
  _count?: {
    favorites: number;
    reports?: number;
  };
  isFavorited?: boolean;
  isOwner?: boolean;
  canContact?: boolean;
  primaryImage?: ListingImage | null;
  favoritedAt?: string;
}

// Listings API
export const listingsApi = {
  // Create listing
  create: (data: any) =>
    api.post<{ success: boolean; listing: Listing }>('/listings', data),
  
  // Get listings with search/filter/pagination
  getAll: (params?: {
    q?: string;
    cat?: string;
    area?: string;
    minPrice?: number;
    maxPrice?: number;
    condition?: 'NEW' | 'USED';
    sort?: 'new' | 'old' | 'price_asc' | 'price_desc';
    cursor?: string;
    limit?: number;
  }) =>
    api.get<{ success: boolean; listings: Listing[]; nextCursor?: string; hasMore: boolean }>('/listings', params),
  
  // Get single listing
  getById: (id: string) =>
    api.get<{ success: boolean; listing: Listing }>(`/listings/${id}`),
  
  // Update listing
  update: (id: string, data: any) =>
    api.patch<{ success: boolean; listing: Listing }>(`/listings/${id}`, data),
  
  // Delete listing
  delete: (id: string) =>
    api.delete<{ success: boolean; message: string }>(`/listings/${id}`),
  
  // Get presigned upload URLs
  getPresignUrls: (id: string, files: { contentType: string; size: number; checksum?: string }[]) =>
    api.post<{ success: boolean; uploadUrls: { key: string; uploadUrl: string; contentType: string }[] }>(`/listings/${id}/images/presign`, { files }),
  
  // Confirm uploaded images
  confirmImages: (id: string, images: { key: string; width?: number; height?: number }[]) =>
    api.post<{ success: boolean; images: ListingImage[] }>(`/listings/${id}/images/confirm`, { images }),
  
  // Delete image
  deleteImage: (id: string, imageId: string) =>
    api.delete<{ success: boolean }>(`/listings/${id}/images/${imageId}`),
  
  // Toggle favorite
  toggleFavorite: (id: string) =>
    api.post<{ success: boolean; isFavorited: boolean }>(`/listings/${id}/favorite`),
  
  // Get user's favorites
  getFavorites: (params?: { cursor?: string; limit?: number }) =>
    api.get<{ success: boolean; listings: Listing[]; nextCursor?: string; hasMore: boolean }>('/listings/me/favorites', params),
  
  // Report listing
  report: (id: string, reason: string, note?: string) =>
    api.post<{ success: boolean; report: any }>(`/listings/${id}/report`, { reason, note }),
  
  // Get user's listings
  getMyListings: (params?: { status?: string; cursor?: string; limit?: number }) =>
    api.get<{ success: boolean; listings: Listing[]; nextCursor?: string; hasMore: boolean }>('/listings/me/listings', params),
};

// Admin API
export const adminApi = {
  getStats: () =>
    api.get<{ success: boolean; stats: any }>('/admin/stats'),
  
  getUsers: (params?: { q?: string; role?: string; trustTier?: string; status?: string; cursor?: string; limit?: number }) =>
    api.get<{ success: boolean; users: any[]; nextCursor?: string; hasMore: boolean }>('/admin/users', params),
  
  userAction: (userId: string, action: 'SUSPEND' | 'BAN' | 'UNSUSPEND' | 'VERIFY_ID', reason?: string) =>
    api.post<{ success: boolean; message: string }>('/admin/users/action', { userId, action, reason }),
  
  getListings: (params?: { q?: string; status?: string; category?: string; area?: string; userId?: string; cursor?: string; limit?: number }) =>
    api.get<{ success: boolean; listings: Listing[]; nextCursor?: string; hasMore: boolean }>('/admin/listings', params),
  
  listingAction: (listingId: string, action: 'REMOVE' | 'RESTORE' | 'FEATURE' | 'UNFEATURE', reason?: string) =>
    api.post<{ success: boolean; message: string }>('/admin/listings/action', { listingId, action, reason }),
  
  getReports: (params?: { status?: string; reason?: string; listingId?: string; reporterId?: string; cursor?: string; limit?: number }) =>
    api.get<{ success: boolean; reports: any[]; nextCursor?: string; hasMore: boolean }>('/admin/reports', params),
  
  updateReport: (id: string, status: 'REVIEWED' | 'DISMISSED' | 'ACTION_TAKEN', note?: string) =>
    api.patch<{ success: boolean; report: any }>(`/admin/reports/${id}`, { status, note }),
  
  getAuditLogs: (params?: { action?: string; entity?: string; actorId?: string; cursor?: string; limit?: number }) =>
    api.get<{ success: boolean; logs: any[]; nextCursor?: string; hasMore: boolean }>('/admin/audit-logs', params),
};