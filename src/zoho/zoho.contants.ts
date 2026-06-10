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
