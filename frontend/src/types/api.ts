export interface User {
  id: number;
  username: string;
  email: string;
}

export interface Equipment {
  id: number;
  equipment_name: string; // Changed from name to match EquipmentSerializer
  equipment_type: string; // Changed from type
  flowrate: number;
  pressure: number;
  temperature: number;
  dataset: number; // Added
}

export interface Dataset {
  id: number;
  name: string;
  file_path?: string | null;
  user?: User;
  uploaded_at: string;
  total_equipment: number;
  avg_flowrate: number;
  avg_pressure: number;
  avg_temperature: number;
  equipment?: Equipment[]; // Serializer includes this
  file_url?: string; // From upload response
}

export interface DatasetSummary {
  dataset_name: string;
  uploaded_at: string;
  equipment: Equipment[];
  total_equipment?: number;
  unique_types?: number;
  avg_flowrate?: number;
  max_pressure?: number;
  type_distribution?: Record<string, number>;
}

export interface BasicStatistics {
  min: number;
  max: number;
  mean: number;
  median: number;
  std: number;
  q1: number;
  q3: number;
}

export interface TypeAnalytics {
  type: string;
  count: number;
  avg_flowrate: number;
  avg_pressure: number;
  avg_temperature: number;
  percentage: number;
}

export interface ScatterPoint {
  x: number;
  y: number;
  equipment: string;
  type: string;
  temperature: number;
}

export interface HistogramPoint {
  bin_start: number;
  bin_end: number;
  count: number;
}

export interface TimeSeriesPoint {
  index: number;
  time: string;
  flowrate: number;
  pressure: number;
  temperature: number;
  equipment: string;
}

export interface Alert {
  type: 'warning' | 'error' | 'info';
  parameter: string;
  message: string;
  value: number;
  threshold: number;
}

export interface DashboardData {
  dataset_info: {
    id: number;
    name: string;
    uploaded_at: string;
    total_records: number;
  };
  summary: {
    total_equipment: number;
    unique_types: number;
    avg_flowrate: number;
    avg_pressure: number;
    avg_temperature: number;
    date_range: {
      start: string;
      end: string;
    };
  };
  basic_statistics: {
    flowrate: BasicStatistics;
    pressure: BasicStatistics;
    temperature: BasicStatistics;
  };
  type_analytics: TypeAnalytics[];
  correlations: {
    flowrate_pressure: number;
    flowrate_temperature: number;
    pressure_temperature: number;
  };
  charts: {
    equipment_data: any[]; // specific shape if needed
    scatter_data: ScatterPoint[];
    histograms: {
      flowrate: HistogramPoint[];
      pressure: HistogramPoint[];
      temperature: HistogramPoint[];
    };
    time_series: TimeSeriesPoint[];
    type_distribution: Array<{ type: string, count: number }>;
  };
  alerts: Alert[];
  raw_data_preview: Equipment[];
}

export interface ComparisonData {
  dataset_id: number;
  dataset_name: string;
  upload_date: string;
  total_equipment: number;
  avg_flowrate: number;
  avg_pressure: number;
  avg_temperature: number;
  type_distribution: Record<string, number>;
}

export interface FilterOptions {
  equipment_types?: string[];
  flowrate_range?: [number, number];
  pressure_range?: [number, number];
  temperature_range?: [number, number];
  [key: string]: unknown;
}

export interface FilterResponse {
  count: number;
  results: Equipment[];
  message?: string;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RefreshTokenRequest {
  refresh: string;
}

export interface CreateDatasetRequest {
  name: string;
  file_path?: string | File | null;
}

export interface UploadResponse {
  message: string;
  total_count: number;
  file_url: string;
  avg_flowrate: number;
  avg_pressure: number;
  avg_temperature: number;
  type_distribution: Record<string, number>;
  dataset_id: number;
}

export interface HistoryItem {
  id: number;
  equipment: Equipment[];
  created_at?: string;
  [key: string]: unknown;
}

export interface ApiResponse<T = unknown> {
  data?: T;
  message?: string;
  error?: string;
  status?: number;
}