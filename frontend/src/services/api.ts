import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  AuthTokens,
  LoginRequest,
  RegisterRequest,
  RefreshTokenRequest,
  Dataset,
  DashboardData,
  ComparisonData,
  FilterOptions,
  FilterResponse,
  DatasetSummary,
  CreateDatasetRequest,
  UploadResponse,
  HistoryItem,
  ApiResponse
} from '@/types/api';

class ApiService {
  private client: AxiosInstance;
  private baseURL: string = process.env.NEXT_PUBLIC_API_URL || '/api';

  constructor() {
    this.client = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: false,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    this.client.interceptors.request.use(
      (config) => {
        const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
        if (token) {
          // Set Authorization after config is created to avoid preflight
          config.headers.set('Authorization', `Bearer ${token}`);
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshToken = typeof window !== 'undefined' ? localStorage.getItem('refresh_token') : null;
            if (refreshToken) {
              const response = await this.refreshToken({ refresh: refreshToken });
              const newAccessToken = response.data.access;

              if (typeof window !== 'undefined') {
                localStorage.setItem('access_token', newAccessToken);
              }

              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
              return this.client(originalRequest);
            }
          } catch {
            if (typeof window !== 'undefined') {
              localStorage.removeItem('access_token');
              localStorage.removeItem('refresh_token');
            }
            window.location.href = '/login';
          }
        }

        return Promise.reject(error);
      }
    );
  }

  async login(credentials: LoginRequest): Promise<AxiosResponse<AuthTokens>> {
    try {
      // Use direct fetch to avoid axios preflight issues
      const formData = new URLSearchParams();
      formData.append('username', credentials.username);
      formData.append('password', credentials.password);

      const response = await fetch(`${this.baseURL}/token`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formData.toString(),
      });

      console.log('🌐 Login response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries())
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Login error response:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { detail: errorText };
        }
        throw new Error(errorData.detail || errorData.message || 'Login failed');
      }

      const data = await response.json();
      console.log('✅ Login success:', data);
      return {
        data,
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        config: {} as any,
      };
    } catch (error) {
      console.error('❌ Login method error:', error);
      throw error;
    }
  }

  async register(userData: RegisterRequest): Promise<AxiosResponse<ApiResponse>> {
    try {
      // Use direct fetch to avoid axios preflight issues
      const response = await fetch(`${this.baseURL}/register`, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData),
      });

      console.log('🌐 Fetch response:', {
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries())
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Backend error response:', errorText);
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch {
          errorData = { detail: errorText };
        }
        throw new Error(errorData.detail || errorData.message || 'Registration failed');
      }

      const data = await response.json();
      console.log('✅ Registration success:', data);
      return {
        data,
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        config: {} as any,
      };
    } catch (error) {
      console.error('❌ Register method error:', error);
      throw error;
    }
  }

  async refreshToken(tokenData: RefreshTokenRequest): Promise<AxiosResponse<{ access: string }>> {
    return this.client.post('/token/refresh', tokenData);
  }

  async getDatasets(): Promise<AxiosResponse<Dataset[]>> {
    return this.client.get('/datasets');
  }

  async getDataset(id: number): Promise<AxiosResponse<Dataset>> {
    return this.client.get(`/datasets/${id}`);
  }

  async createDataset(data: CreateDatasetRequest): Promise<AxiosResponse<Dataset>> {
    return this.client.post('/datasets', data);
  }

  async getDatasetSummary(id: number): Promise<AxiosResponse<DatasetSummary>> {
    return this.client.get(`/datasets/${id}/summary`);
  }

  async getDashboardData(id: number): Promise<AxiosResponse<DashboardData>> {
    return this.client.get(`/dashboard-data/${id}`);
  }

  async uploadCSV(id: number, file: File): Promise<AxiosResponse<UploadResponse>> {
    const formData = new FormData();
    formData.append('file', file);

    // Use postForm to automatically handle specific headers for multipart/form-data
    // This also uses the class interceptors for Auth token management
    return this.client.postForm(`/datasets/${id}/upload_csv`, formData);
  }

  async generatePDF(id: number): Promise<AxiosResponse<Blob>> {
    return this.client.get(`/datasets/${id}/generate_pdf`, {
      responseType: 'blob',
    });
  }

  async filterData(datasetId: number, filters: FilterOptions): Promise<AxiosResponse<FilterResponse>> {
    return this.client.post(`/filter-data/${datasetId}`, { filters });
  }

  async compareDatasets(): Promise<AxiosResponse<ComparisonData[]>> {
    return this.client.get('/compare'); // Assuming no ID needed based on view
  }

  async deleteDataset(id: number): Promise<AxiosResponse<void>> {
    return this.client.delete(`/datasets/${id}`);
  }

  async deleteDatasetCSV(id: number): Promise<AxiosResponse<{ message: string; dataset_id: number }>> {
    return this.client.delete(`/datasets/${id}/delete_csv`);
  }

  async getHistory(): Promise<AxiosResponse<HistoryItem[]>> {
    return this.client.get('/history');
  }

  async addToHistory(data: Record<string, unknown>): Promise<AxiosResponse<HistoryItem>> {
    return this.client.post('/history', data);
  }

  setAuthToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', token);
    }
  }

  setRefreshToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('refresh_token', token);
    }
  }

  getAuthToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token');
    }
    return null;
  }

  clearTokens() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
    }
  }

  isAuthenticated(): boolean {
    return !!this.getAuthToken();
  }
}

export const apiService = new ApiService();
export default apiService;