// src/zoho/zoho.constants.ts

export enum ZohoUrlType {
  DATA = 'data',
  META = 'meta',
  BULK = 'bulk',
  PUBLISH = 'publish',
  CUSTOM = 'custom',
}

// Optional: Creates a type union: 'data' | 'meta' | 'bulk' | 'publish' | 'custom'
export type ZohoUrlTypeStrings = `${ZohoUrlType}`;

export const ReportFormMapping = {
  New_Vendor_Login_Details: 'New_Vendor_Login',
  Partner_Registration_Details: 'Partner_Registration_Form',
  Organisation_Onboarding_Report: 'Organisation_Onboarding',
  Company_Onboarding_Report: 'Company_Onboarding',
  All_Vendor_Certifications: 'Vendor_Certifications',
  Company_RFQ_Report: 'Company_RFQ',
  Roles_and_Permissions_Report: 'Roles_and_Permissions',
  All_MM_Manager_Login_Details: 'MM_Manager_Login_Details',
  All_Employee_Databases: 'Employee_Database',
  Company_RFQ_Part_Wise_Report: 'Company_RFQ_Part_Wise',
  Notifications_New_Report: 'Notifications_New',
  Copy_of_Notifications_New_Report: 'Notifications_New',
  Internal_RFQ_Form_Report: 'Internal_RFQ_Form',
  Internal_RFQ_Part_Wise_Report: 'Internal_RFQ_Part_Wise',
  Partner_Quotation_Report: 'Partner_Quotation',
  Logins_Report: 'Logins',
  Metrics_Report: 'Metrics',
  Partner_Logins_Report: 'Partner_Logins',
  All_Clicks: 'Clicks',
  All_Departments: 'Department',
  All_Roles: 'Roles',
  All_Step_File_Viewers: 'Step_File_Viewer',
  All_Proposals: 'Proposals',
  All_Company_Po: 'Company_PO',
  COPO_Part_Details_Report: 'COPO_Part_Details',
  All_Copo_tool_Details: 'COPO_Tool_Detail',
};
