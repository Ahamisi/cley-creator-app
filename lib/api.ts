const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

// Types for API responses
export interface ApiResponse<T = any> {
  message: string;
  data?: T;
}

export interface UserCategory {
  value: string;
  label: string;
}

export interface UserGoal {
  value: string;
  label: string;
  description: string;
}

export interface UsernameCheck {
  available: boolean;
  username: string;
  message: string;
}

export interface UserStatus {
  hasPassword: boolean;
  isKnownDevice: boolean;
  requiresTempCode: boolean;
  canUsePassword: boolean;
  user: {
    id: string;
    email: string;
    username: string;
    hasCompletedOnboarding: boolean;
    onboardingStep: number;
  };
  message: string;
}

export interface LoginResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    username: string;
    hasCompletedOnboarding: boolean;
    onboardingStep: number;
  };
  expires_in: string;
  message: string;
}

export interface Link {
  id: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  title: string;
  url: string;
  type: string;
  layout: string;
  thumbnailUrl: string | null;
  isActive: boolean;
  clickCount: number;
  displayOrder: number;
  openInNewTab: boolean;
  isFeatured: boolean;
  lastClickedAt: string | null;
}

export interface LinksResponse {
  message: string;
  links: Link[];
  total: number;
}

export interface Platform {
  id: string;
  name: string;
  domain: string;
  icon: string;
  category: string;
  subcategory: string;
  color: string;
  verified: boolean;
  patterns: string[];
  description: string;
}

export interface SupportedPlatformsResponse {
  message: string;
  platforms: Record<string, Platform[]>;
  total: number;
  categories: string[];
  iconBaseUrl: string;
  namingConvention: {
    format: string;
    examples: string[];
    note: string;
  };
}

export interface UserOnboardingStatus {
  user: {
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    category: string;
    goal: string;
    profileTitle: string;
    bio: string;
    profileImageUrl: string;
    profileImageGradient: string;
    hasCompletedOnboarding: boolean;
    isEmailVerified: boolean;
    onboardingStep: number;
    createdAt: string;
    updatedAt: string;
  };
  onboardingStep: number;
  hasCompletedOnboarding: boolean;
  isEmailVerified: boolean;
  nextSteps: string[];
}

export interface SocialLink {
  id: string;
  createdAt: string;
  updatedAt: string;
  userId: string;
  platform: string;
  username: string;
  url: string;
  iconPosition: "top" | "bottom";
  displayOrder: number;
  isActive: boolean;
  clickCount: number;
  lastClickedAt: string | null;
}

export interface SocialLinksResponse {
  message: string;
  socialLinks: SocialLink[];
  total: number;
}

export interface SocialLinkPlatform {
  value: string;
  label: string;
  urlPattern?: string;
}

export interface SocialLinkPlatformsResponse {
  message: string;
  platforms: SocialLinkPlatform[];
}

const getAuthToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("authToken");
  }
  return null;
};

const handleUnauthorized = () => {
  if (typeof window !== "undefined") {
    // Clear the invalid token
    localStorage.removeItem("authToken");
    // Redirect to login
    window.location.href = "/login";
  }
};

export const api = {
  get: async (endpoint: string) => {
    const token = getAuthToken();
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      headers,
    });
    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 401) {
        handleUnauthorized();
      }
      throw { response: { data: errorData } };
    }
    return response.json();
  },
  
  post: async (endpoint: string, data: any) => {
    const token = getAuthToken();
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers,
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 401) {
        handleUnauthorized();
      }
      throw { response: { data: errorData } };
    }
    return response.json();
  },

  put: async (endpoint: string, data: any) => {
    const token = getAuthToken();
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "PUT",
      headers,
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 401) {
        handleUnauthorized();
      }
      throw { response: { data: errorData } };
    }
    return response.json();
  },

  delete: async (endpoint: string) => {
    const token = getAuthToken();
    const headers: HeadersInit = { "Content-Type": "application/json" };
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "DELETE",
      headers,
    });
    if (!response.ok) {
      const errorData = await response.json();
      if (response.status === 401) {
        handleUnauthorized();
      }
      throw { response: { data: errorData } };
    }
    return response.json();
  },
};

// Device fingerprinting
const getDeviceFingerprint = (): string => {
  if (typeof window === "undefined") return "";
  
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.textBaseline = 'top';
    ctx.font = '14px Arial';
    ctx.fillText('Device fingerprint', 2, 2);
  }
  
  const fingerprint = [
    navigator.userAgent,
    navigator.language,
    screen.width + 'x' + screen.height,
    new Date().getTimezoneOffset(),
    canvas.toDataURL()
  ].join('|');
  
  // Simple hash function
  let hash = 0;
  for (let i = 0; i < fingerprint.length; i++) {
    const char = fingerprint.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  return Math.abs(hash).toString(36);
};

// Auth API endpoints
export const authApi = {
  // Check user and device status
  checkUser: (email: string): Promise<UserStatus> => api.post("/auth/check-user", { 
    email, 
    deviceFingerprint: getDeviceFingerprint() 
  }),
  
  // Traditional login with password
  login: (email: string, password: string): Promise<LoginResponse> => api.post("/auth/login", { 
    email, 
    password, 
    deviceFingerprint: getDeviceFingerprint() 
  }),
  
  // Send temporary code
  sendTempCode: (email: string, reason?: "new_device" | "forgot_password" | "onboarding") => api.post("/auth/send-temp-code", { 
    email, 
    reason: reason || "onboarding" 
  }),
  
  // Verify temporary code
  verifyTempCode: (email: string, code: string): Promise<LoginResponse> => api.post("/auth/verify-temp-code", { 
    email, 
    code, 
    deviceFingerprint: getDeviceFingerprint() 
  }),
  
  // Resend temporary code
  resendTempCode: (email: string) => api.post("/auth/resend-temp-code", { email }),
  
  // Register user (existing)
  register: (email: string, username: string) => api.post("/users/register", { email, username }),
  
  // Check username availability
  checkUsername: (username: string) => api.post("/users/check-username", { username }),
  
  // Get user categories
  getCategories: () => api.get("/users/categories"),
  
  // Get user goals
  getGoals: () => api.get("/users/goals"),
  
  // Update personal info
  updatePersonalInfo: (data: { firstName: string; lastName: string; category: string }) =>
    api.put("/users/personal-info", data),
  
  // Update username
  updateUsername: (username: string) => api.put("/users/username", { username }),
  
  // Update goal
  updateGoal: (goal: string) => api.put("/users/goal", { goal }),
  
  // Update profile
  updateProfile: (data: { profileTitle: string; bio: string; profileImageUrl?: string; profileImageGradient?: string }) =>
    api.put("/users/profile", data),
  
  // Mark onboarding as complete
  completeOnboarding: (data: {
    profileTitle: string;
    bio: string;
    profileImageUrl: string;
  }) => api.post("/users/complete-onboarding", data),
  
  // Links API
  getLinks: (includeInactive: boolean = true, type?: string) => {
    const params = new URLSearchParams();
    if (includeInactive) params.append('includeInactive', 'true');
    if (type) params.append('type', type);
    return api.get(`/links?${params.toString()}`);
  },
  
  createLink: (data: {
    title: string;
    url: string;
    type?: string;
    layout?: string;
    thumbnailUrl?: string;
    isActive?: boolean;
    openInNewTab?: boolean;
    isFeatured?: boolean;
  }) => api.post("/links", data),
  
  updateLink: (id: string, data: {
    title?: string;
    url?: string;
    type?: string;
    layout?: string;
    thumbnailUrl?: string;
    isActive?: boolean;
    openInNewTab?: boolean;
    isFeatured?: boolean;
  }) => api.put(`/links/${id}`, data),
  
  deleteLink: (id: string) => api.delete(`/links/${id}`),
  
  reorderLinks: (linkIds: string[]) => api.put("/links/reorder", linkIds),
  
  // Supported platforms API
  getSupportedPlatforms: (category?: string, search?: string) => {
    const params = new URLSearchParams();
    if (category) params.append('category', category);
    if (search) params.append('search', search);
    return api.get(`/links/supported-platforms?${params.toString()}`);
  },
  
      // User onboarding status
      getOnboardingStatus: (): Promise<UserOnboardingStatus> => api.get("/users/onboarding-status"),

      // Get user profile by username (public)
      getUserProfile: (username: string): Promise<{
        message: string;
        user: {
          id: string;
          username: string;
          firstName: string;
          lastName: string;
          bio: string;
          profileImageUrl?: string;
          profileImageGradient?: string;
          goal: string;
          category: string;
          isVerified: boolean;
          createdAt: string;
          totalViews?: number;
          totalClicks?: number;
          totalProducts?: number;
          totalEvents?: number;
        };
      }> => api.get(`/users/profile/${username}`),

      // Social Links API
      getSocialLinks: (): Promise<SocialLinksResponse> => api.get("/social-links"),
      getSocialLinkPlatforms: (): Promise<SocialLinkPlatformsResponse> => api.get("/social-links/platforms"),
      createSocialLink: (data: {
        platform: string;
        username: string;
        url: string;
        iconPosition?: "top" | "bottom";
        displayOrder?: number;
      }) => api.post("/social-links", data),
      updateSocialLink: (id: string, data: {
        username?: string;
        url?: string;
        isActive?: boolean;
      }) => api.put(`/social-links/${id}`, data),
      deleteSocialLink: (id: string) => api.delete(`/social-links/${id}`),
      updateSocialLinkSettings: (data: {
        iconPosition: "top" | "bottom";
        activePlatforms: string[];
      }) => api.put("/social-links/icon-settings", data),
      reorderSocialLinks: (data: {
        linkIds: string[];
      }) => api.put("/social-links", data),

  // Onboarding API (Fixed flow)
  updatePersonalInfoStep: (data: {
    firstName: string;
    lastName: string;
    category: string;
  }) => api.put("/users/personal-info", data),
  updateGoalStep: (goal: string) => api.put("/users/goal", { goal }),
};

// Store Management API - Complete Implementation
export const storeApi = {
  // Check store status
  checkStores: (): Promise<{
    message: string;
    hasStores: boolean;
    storeCount: number;
    canCreateMore: boolean;
    maxStores: number;
    stores: any[];
  }> => api.get("/stores/check"),

  // Create store
  createStore: (data: {
    name: string;
    storeUrl: string;
    description?: string;
    currency?: string;
    logoUrl?: string;
    bannerUrl?: string;
  }): Promise<{
    message: string;
    store: any;
  }> => api.post("/stores", data),

  // Get user stores
  getStores: (includeInactive = false): Promise<{
    message: string;
    stores: any[];
    total: number;
    hasStores: boolean;
    canCreateMore: boolean;
  }> => api.get(`/stores?includeInactive=${includeInactive}`),

  // Get store details
  getStore: (storeId: string): Promise<{
    message: string;
    store: any;
  }> => api.get(`/stores/${storeId}`),

  // Update store
  updateStore: (storeId: string, data: {
    name?: string;
    description?: string;
    currency?: string;
    allowReviews?: boolean;
    enableInventoryTracking?: boolean;
    lowStockThreshold?: number;
    returnPolicy?: string;
    shippingPolicy?: string;
  }): Promise<{
    message: string;
    store: any;
  }> => api.put(`/stores/${storeId}`, data),

  // Update store status
  updateStoreStatus: (storeId: string, status: "draft" | "active" | "paused" | "suspended" | "archived"): Promise<{
    message: string;
    store: any;
  }> => api.put(`/stores/${storeId}/status`, { status }),

  // Check store URL availability
  checkStoreUrlAvailability: (storeUrl: string): Promise<{
    message: string;
    storeUrl: string;
    isAvailable: boolean;
    suggestion?: string;
  }> => api.get(`/stores/check-url/${storeUrl}`),

  // Get store analytics
  getStoreAnalytics: (storeId?: string): Promise<{
    message: string;
    analytics: {
      stores: any[];
      summary: {
        totalStores: number;
        activeStores: number;
        totalProducts: number;
        totalOrders: number;
        totalRevenue: number;
        averageRevenuePerStore: number;
      };
    };
  }> => {
    const url = storeId ? `/stores/analytics?storeId=${storeId}` : "/stores/analytics";
    return api.get(url);
  },

  // Get public store
  getPublicStore: (storeUrl: string): Promise<{
    message: string;
    store: any;
  }> => api.get(`/stores/public/${storeUrl}`),

  // Delete store (soft delete)
  deleteStore: (storeId: string): Promise<{
    message: string;
  }> => api.delete(`/stores/${storeId}`),

  // Restore store
  restoreStore: (storeId: string): Promise<{
    message: string;
    store: any;
  }> => api.put(`/stores/${storeId}/restore`, {}),

  // Get deleted stores
  getDeletedStores: (): Promise<{
    message: string;
    stores: any[];
    total: number;
  }> => api.get("/stores/deleted"),

  // Suspend store (Admin)
  suspendStore: (storeId: string, reason: string): Promise<{
    message: string;
    store: any;
  }> => api.put(`/stores/${storeId}/suspend`, { reason }),

  // Unsuspend store (Admin)
  unsuspendStore: (storeId: string): Promise<{
    message: string;
    store: any;
  }> => api.put(`/stores/${storeId}/unsuspend`, {}),

  // Store Onboarding API
  // Start onboarding
  startOnboarding: () => api.post("/stores/onboarding/start", {}),

  // Get onboarding status
  getOnboardingStatus: () => api.get("/stores/onboarding/status"),

  // Update business type
  updateBusinessType: (businessType: string) => 
    api.put("/stores/onboarding/business-type", { businessType }),

  // Update sales channels
  updateSalesChannels: (salesChannels: string[]) => 
    api.put("/stores/onboarding/sales-channels", { salesChannels }),

  // Update product types
  updateProductTypes: (productTypes: string[]) => 
    api.put("/stores/onboarding/product-types", { productTypes }),

  // Update store setup
  updateStoreSetup: (data: {
    storeName: string;
    storeUrl: string;
    storeDescription?: string;
    currency?: string;
    logoUrl?: string;
    bannerUrl?: string;
  }) => api.put("/stores/onboarding/store-setup", data),

  // Complete onboarding
  completeOnboarding: (data: {
    storeName: string;
    storeUrl: string;
    storeDescription?: string;
    currency?: string;
    logoUrl?: string;
    bannerUrl?: string;
  }) => api.post("/stores/onboarding/complete", data),

  // Complete without store
  completeWithoutStore: (data: {
    storeName?: string;
    storeUrl?: string;
    storeDescription?: string;
    currency?: string;
    logoUrl?: string;
    bannerUrl?: string;
  }) => api.post("/stores/onboarding/complete-without-store", data),

  // Get options
  getBusinessTypes: () => api.get("/stores/onboarding/options/business-types"),
  getSalesChannels: () => api.get("/stores/onboarding/options/sales-channels"),
  getProductTypes: () => api.get("/stores/onboarding/options/product-types"),
};

// Product Management API - Complete Implementation
export const productApi = {
  // Get store products
  getProducts: (storeId: string, includeInactive = false): Promise<{
    message: string;
    products: any[];
    total: number;
  }> => api.get(`/stores/${storeId}/products?includeInactive=${includeInactive}`),

  // Get product details
  getProduct: (storeId: string, productId: string): Promise<{
    message: string;
    product: any;
  }> => api.get(`/stores/${storeId}/products/${productId}`),

  // Create product
  createProduct: (storeId: string, data: any): Promise<{
    message: string;
    product: any;
  }> => api.post(`/stores/${storeId}/products`, data),

  // Update product
  updateProduct: (storeId: string, productId: string, data: any): Promise<{
    message: string;
    product: any;
  }> => api.put(`/stores/${storeId}/products/${productId}`, data),

  // Update product variant
  updateProductVariant: (storeId: string, productId: string, variantId: string, data: any): Promise<{
    message: string;
    variant: any;
  }> => api.put(`/stores/${storeId}/products/${productId}/variants/${variantId}`, data),

  // Update product status
  updateProductStatus: (storeId: string, productId: string, status: "draft" | "active" | "archived"): Promise<{
    message: string;
    product: any;
  }> => api.put(`/stores/${storeId}/products/${productId}/status`, { status }),

  // Publish/unpublish product
  publishProduct: (storeId: string, productId: string, isPublished: boolean): Promise<{
    message: string;
    product: any;
  }> => api.put(`/stores/${storeId}/products/${productId}/publish`, { isPublished }),

  // Delete product
  deleteProduct: (storeId: string, productId: string): Promise<{
    message: string;
  }> => api.delete(`/stores/${storeId}/products/${productId}`),

  // Duplicate product
  duplicateProduct: (storeId: string, productId: string): Promise<{
    message: string;
    product: any;
  }> => api.post(`/stores/${storeId}/products/${productId}/duplicate`, {}),

  // Search products with advanced filtering
  searchProducts: (storeId: string, params: {
    search?: string;
    availability?: "in_stock" | "low_stock" | "out_of_stock";
    category?: string;
    vendor?: string;
    tags?: string[];
    minPrice?: number;
    maxPrice?: number;
    sortBy?: "createdAt" | "updatedAt" | "title" | "price" | "inventoryQuantity" | "orderCount" | "viewCount";
    sortOrder?: "ASC" | "DESC";
    page?: number;
    limit?: number;
  }): Promise<{
    message: string;
    products: any[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }> => {
    const queryString = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => queryString.append(key + '[]', v));
        } else {
          queryString.append(key, value.toString());
        }
      }
    });
    return api.get(`/stores/${storeId}/products/search?${queryString.toString()}`);
  },

  // Get all tags with usage count
  getTags: (storeId: string): Promise<{
    message: string;
    tags: Array<{
      tag: string;
      count: number;
    }>;
  }> => api.get(`/stores/${storeId}/products/tags`),

  // Get products by specific tag
  getProductsByTag: (storeId: string, tag: string): Promise<{
    message: string;
    products: any[];
    total: number;
  }> => api.get(`/stores/${storeId}/products/tags/${encodeURIComponent(tag)}`),

  // Bulk update tags for multiple products
  bulkUpdateTags: (storeId: string, data: {
    productIds: string[];
    tags: string[];
  }): Promise<{
    message: string;
    updated: number;
  }> => api.put(`/stores/${storeId}/products/bulk/tags`, data),

  // Bulk update price for multiple products
  bulkUpdatePrice: (storeId: string, data: {
    productIds: string[];
    price: number;
  }): Promise<{
    message: string;
    updated: number;
  }> => api.put(`/stores/${storeId}/products/bulk/price`, data),
};

// Public Storefront API
export const publicApi = {
  // Get public product (increments view count)
  getPublicProduct: (storeUrl: string, productHandle: string): Promise<{
    message: string;
    product: {
      id: string;
      title: string;
      handle: string;
      description: string;
      price: number;
      compareAtPrice?: number;
      weight?: number;
      requiresShipping: boolean;
      tags: string[];
      viewCount: number;
      images: Array<{
        imageUrl: string;
        altText: string;
        isPrimary: boolean;
      }>;
      variants: Array<{
        title: string;
        price: number;
        inventoryQuantity: number;
        option1Name: string;
        option1Value: string;
        option2Name: string;
        option2Value: string;
        option3Name: string;
        option3Value: string;
      }>;
      store: {
        name: string;
        storeUrl: string;
        logoUrl?: string;
      };
    };
  }> => api.get(`/public/${storeUrl}/products/${productHandle}`),
};

// Store Orders API
export const orderApi = {
  // Create guest order
  createGuestOrder: (storeId: string, data: {
    items: Array<{
      productId: string;
      variantId?: string;
      quantity: number;
    }>;
    customer: {
      email: string;
      firstName: string;
      lastName: string;
      phone?: string;
    };
    shippingAddress: {
      address: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
    };
    billingAddress?: {
      address: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
    };
    customerNotes?: string;
    useShippingAsBilling?: boolean;
    currency: string;
    paymentMethod: string;
  }): Promise<{
    message: string;
    order: any;
    paymentUrl: string;
  }> => api.post(`/stores/${storeId}/orders`, data),

  // Create authenticated order
  createAuthenticatedOrder: (storeId: string, data: any): Promise<{
    message: string;
    order: any;
    paymentUrl: string;
  }> => api.post(`/stores/${storeId}/orders/authenticated`, data),

  // Get user orders
  getUserOrders: (): Promise<{
    message: string;
    orders: any[];
    pagination: any;
  }> => api.get('/orders'),

  // Get specific order
  getOrder: (orderId: string): Promise<{
    message: string;
    order: any;
  }> => api.get(`/orders/${orderId}`),

  // Track order (guest)
  trackOrder: (email: string, orderNumber: string): Promise<{
    message: string;
    order: any;
  }> => api.get(`/orders/track?email=${email}&orderNumber=${orderNumber}`),

  // Get store orders (for store owners)
  getStoreOrders: (storeId: string, filters?: {
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    message: string;
    orders: any[];
    pagination: any;
  }> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    
    return api.get(`/stores/${storeId}/orders?${params}`);
  },

  // Update order status
  updateOrderStatus: (storeId: string, orderId: string, data: {
    status: string;
    trackingNumber?: string;
    carrier?: string;
    notes?: string;
  }): Promise<{
    message: string;
    order: any;
  }> => api.put(`/stores/${storeId}/orders/${orderId}/status`, data),

  // Cancel order
  cancelOrder: (storeId: string, orderId: string, data: {
    reason: string;
  }): Promise<{
    message: string;
    order: any;
  }> => api.put(`/stores/${storeId}/orders/${orderId}/cancel`, data),
};

// Store Transactions API
export const transactionApi = {
  // Get store transactions
  getStoreTransactions: (storeId: string, filters?: {
    status?: string;
    startDate?: string;
    endDate?: string;
    page?: number;
    limit?: number;
    orderId?: string;
  }): Promise<{
    message: string;
    store: any;
    transactions: any[];
    pagination: any;
    filters: any;
  }> => {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    if (filters?.orderId) params.append('orderId', filters.orderId);
    
    return api.get(`/stores/${storeId}/transactions?${params}`);
  },

  // Get transaction summary
  getTransactionSummary: (storeId: string, dateRange?: {
    startDate?: string;
    endDate?: string;
  }): Promise<{
    message: string;
    store: any;
    summary: any;
  }> => {
    const params = new URLSearchParams();
    if (dateRange?.startDate) params.append('startDate', dateRange.startDate);
    if (dateRange?.endDate) params.append('endDate', dateRange.endDate);
    
    return api.get(`/stores/${storeId}/transactions/summary?${params}`);
  },

  // Get transaction analytics
  getTransactionAnalytics: (storeId: string, filters?: {
    startDate?: string;
    endDate?: string;
    groupBy?: string;
  }): Promise<{
    message: string;
    store: any;
    analytics: any;
  }> => {
    const params = new URLSearchParams();
    if (filters?.startDate) params.append('startDate', filters.startDate);
    if (filters?.endDate) params.append('endDate', filters.endDate);
    if (filters?.groupBy) params.append('groupBy', filters.groupBy || 'day');
    
    return api.get(`/stores/${storeId}/transactions/analytics?${params}`);
  },
};

// Store Balance API
export const balanceApi = {
  // Get store balance
  getStoreBalance: (storeId: string): Promise<{
    message: string;
    store: any;
    balance: any;
  }> => api.get(`/stores/${storeId}/balance`),

  // Get balance history
  getBalanceHistory: (storeId: string, filters?: {
    page?: number;
    limit?: number;
  }): Promise<{
    message: string;
    store: any;
    history: any[];
    pagination: any;
  }> => {
    const params = new URLSearchParams();
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());
    
    return api.get(`/stores/${storeId}/balance/history?${params}`);
  },

    // Initiate payout
    initiatePayout: (storeId: string, data: {
      amount: number;
      currency: string;
      payoutMethod: string;
    }): Promise<{
      message: string;
      payout: any;
      note: string;
    }> => api.post(`/stores/${storeId}/balance/payout`, data),
  };

  // Creator Settings API
  export const settingsApi = {
    // Get creator settings
    getSettings: (): Promise<{
      message: string;
      settings: {
        id: string;
        theme: 'light' | 'dark' | 'auto';
        language: string;
        emailNotifications: boolean;
        smsNotifications: boolean;
        pushNotifications: boolean;
        marketingEmails: boolean;
        publicProfile: boolean;
        showEmail: boolean;
        showPhone: boolean;
        allowMessages: boolean;
        allowComments: boolean;
        payoutFrequency: 'daily' | 'weekly' | 'monthly' | 'manual';
        minimumPayoutThreshold: number;
        autoPayout: boolean;
        preferredCurrency: string;
        taxCountry: string;
        taxId: string;
        businessName: string;
        businessAddress: string;
        businessCity: string;
        businessState: string;
        businessZipCode: string;
        customSettings: any;
        bio: string;
        website: string;
        socialLinks: any;
        createdAt: string;
        updatedAt: string;
      };
    }> => api.get('/creator-settings'),

    // Update creator settings
    updateSettings: (data: any): Promise<{
      message: string;
      settings: any;
    }> => api.put('/creator-settings', data),

    // Get payout settings
    getPayoutSettings: (filters?: {
      method?: 'bank_transfer' | 'paypal' | 'stripe_connect' | 'wise' | 'crypto';
      status?: 'active' | 'pending' | 'verified' | 'rejected' | 'suspended';
      isActive?: boolean;
      page?: number;
      limit?: number;
    }): Promise<{
      message: string;
      settings: any[];
      pagination: any;
    }> => {
      const params = new URLSearchParams();
      if (filters?.method) params.append('method', filters.method);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.isActive !== undefined) params.append('isActive', filters.isActive.toString());
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      
      return api.get(`/creator-settings/payouts?${params}`);
    },

    // Get payout setting by ID
    getPayoutSetting: (payoutId: string): Promise<{
      message: string;
      setting: any;
    }> => api.get(`/creator-settings/payouts/${payoutId}`),

    // Create payout setting
    createPayoutSetting: (data: {
      method: 'bank_transfer' | 'paypal' | 'stripe_connect' | 'wise' | 'crypto';
      isDefault?: boolean;
      bankName?: string;
      accountNumber?: string;
      routingNumber?: string;
      swiftCode?: string;
      accountType?: string;
      accountHolderName?: string;
      country?: string;
      address?: string;
      city?: string;
      state?: string;
      zipCode?: string;
      paypalEmail?: string;
      paypalMerchantId?: string;
      stripeAccountId?: string;
      stripeConnectId?: string;
      wiseEmail?: string;
      wiseAccountId?: string;
      cryptoCurrency?: string;
      cryptoAddress?: string;
      cryptoNetwork?: string;
    }): Promise<{
      message: string;
      setting: any;
    }> => api.post('/creator-settings/payouts', data),

    // Update payout setting
    updatePayoutSetting: (payoutId: string, data: any): Promise<{
      message: string;
      setting: any;
    }> => api.put(`/creator-settings/payouts/${payoutId}`, data),

    // Delete payout setting
    deletePayoutSetting: (payoutId: string): Promise<{
      message: string;
    }> => api.delete(`/creator-settings/payouts/${payoutId}`),

    // Set default payout setting
    setDefaultPayoutSetting: (payoutId: string): Promise<{
      message: string;
      setting: any;
    }> => api.put(`/creator-settings/payouts/${payoutId}/default`),

    // Get default payout setting
    getDefaultPayoutSetting: (): Promise<{
      message: string;
      setting: any;
    }> => api.get('/creator-settings/payouts/default'),

    // Get verified payout settings
    getVerifiedPayoutSettings: (): Promise<{
      message: string;
      settings: any[];
    }> => api.get('/creator-settings/payouts/verified'),
  };

  // Digital Products API
  export const digitalProductApi = {
    // Upload digital file
    uploadDigitalFile: (storeId: string, productId: string, data: FormData): Promise<{
      message: string;
      digitalProduct: any;
    }> => api.post(`/stores/${storeId}/products/${productId}/digital/upload`, data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }),

    // Get digital product details
    getDigitalProduct: (storeId: string, productId: string): Promise<{
      message: string;
      digitalProduct: {
        id: string;
        digitalType: 'ebook' | 'audio' | 'video' | 'software' | 'course' | 'template';
        fileName: string;
        fileSize: number;
        fileType: string;
        accessControlType: 'email_only' | 'password_protected' | 'time_limited' | 'download_limited' | 'single_use' | 'subscription';
        maxDownloads: number;
        maxConcurrentUsers: number;
        watermarkEnabled: boolean;
        watermarkText: string;
        autoDeliver: boolean;
        deliverySubject: string;
        ipRestriction: boolean;
        deviceFingerprinting: boolean;
        preventScreenshots: boolean;
        preventPrinting: boolean;
        preventCopying: boolean;
        viewerType: string;
        viewerConfig: any;
        totalDownloads: number;
        totalViews: number;
        uniqueAccessors: number;
        isActive: boolean;
        createdAt: string;
        updatedAt: string;
      };
    }> => api.get(`/stores/${storeId}/products/${productId}/digital`),

    // Update digital product settings
    updateDigitalProduct: (storeId: string, productId: string, data: {
      accessControlType?: string;
      accessPassword?: string;
      maxDownloads?: number;
      watermarkEnabled?: boolean;
      autoDeliver?: boolean;
      deliverySubject?: string;
      preventPrinting?: boolean;
      isActive?: boolean;
      accessDurationHours?: number;
      watermarkText?: string;
      ipRestriction?: boolean;
      deviceFingerprinting?: boolean;
      preventScreenshots?: boolean;
      preventCopying?: boolean;
      viewerType?: string;
      viewerConfig?: any;
      allowedIps?: string[];
    }): Promise<{
      message: string;
      digitalProduct: any;
    }> => api.put(`/stores/${storeId}/products/${productId}/digital`, data),

    // Get access analytics
    getDigitalProductAnalytics: (storeId: string, productId: string): Promise<{
      message: string;
      analytics: {
        totalAccess: number;
        activeAccess: number;
        totalDownloads: number;
        totalViews: number;
        uniqueUsers: number;
        recentAccess: Array<{
          id: string;
          customerEmail: string;
          customerName: string;
          accessType: string;
          status: string;
          accessCount: number;
          downloadCount: number;
          lastAccessedAt: string;
          expiresAt: string | null;
          createdAt: string;
        }>;
      };
    }> => api.get(`/stores/${storeId}/products/${productId}/digital/analytics`),

    // Get access records
    getAccessRecords: (storeId: string, productId: string, filters?: {
      page?: number;
      limit?: number;
      status?: 'active' | 'expired' | 'revoked';
      accessType?: 'purchase' | 'gift' | 'promotional';
      customerEmail?: string;
    }): Promise<{
      message: string;
      accessRecords: any[];
      pagination: any;
    }> => {
      const params = new URLSearchParams();
      if (filters?.page) params.append('page', filters.page.toString());
      if (filters?.limit) params.append('limit', filters.limit.toString());
      if (filters?.status) params.append('status', filters.status);
      if (filters?.accessType) params.append('accessType', filters.accessType);
      if (filters?.customerEmail) params.append('customerEmail', filters.customerEmail);
      
      return api.get(`/stores/${storeId}/products/${productId}/digital/access?${params}`);
    },

    // Revoke access
    revokeAccess: (accessId: string, data: {
      reason: string;
    }): Promise<{
      message: string;
    }> => api.put(`/digital-products/access/${accessId}/revoke`, data),

    // Get digital access (customer endpoint)
    getDigitalAccess: (accessToken: string, params?: {
      password?: string;
      deviceFingerprint?: string;
    }): Promise<Response> => {
      const queryParams = new URLSearchParams();
      if (params?.password) queryParams.append('password', params.password);
      if (params?.deviceFingerprint) queryParams.append('deviceFingerprint', params.deviceFingerprint);
      
      return fetch(`/api/digital-access/${accessToken}?${queryParams}`);
    },

    // Download digital product (customer endpoint)
    downloadDigitalProduct: (accessToken: string, params?: {
      password?: string;
      deviceFingerprint?: string;
    }): Promise<Response> => {
      const queryParams = new URLSearchParams();
      if (params?.password) queryParams.append('password', params.password);
      if (params?.deviceFingerprint) queryParams.append('deviceFingerprint', params.deviceFingerprint);
      
      return fetch(`/api/digital-access/${accessToken}/download?${queryParams}`);
    },
  };

