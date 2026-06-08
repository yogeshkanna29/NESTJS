export interface ZohoReportResponse {
  data: Record<string, unknown>[];
}

export interface ZohoReportsResponse {
  reports: ZohoReportsInResponse[];
}

export interface ZohoReportsInResponse {
  link_name: string;
  type: number;
  display_name?: string;
}

export interface ZohoFormResponse {
  data: Record<string, unknown>[];
}
