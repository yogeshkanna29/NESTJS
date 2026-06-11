export interface ZohoAccessTokenResponse {
  access_token: string;
}
// export interface ZohoReportResponse {
//   data: Record<string, unknown>[];
//   record_cursor?: string;
// }

export interface ZohoReportsResponse {
  reports: ZohoReportsInResponse[];
}

export interface ZohoReportsInResponse {
  link_name: string;
  type: number;
  display_name?: string;
}

export interface ZohoFormResponse {
  data: {
    link_name: string;
    [key: string]: any;
  }[];
}

export interface ZohoFormField {
  unique: boolean;
  display_name: string;
  link_name: string;
  type: number;
}

export interface ZohoMetaFormData {
  fields: ZohoFormField[];
}
export interface ZohoRecord {
  ID: string;
  [key: string]: unknown;
}

export interface ZohoReportResponse {
  data: ZohoRecord[];
}
