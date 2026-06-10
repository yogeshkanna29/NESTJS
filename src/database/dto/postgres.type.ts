export interface TableExistsRow {
  exists: boolean;
}

export interface TableDropAll {
  tablename: string;
}

export interface TableGetAllRow {
  table_name: string;
}
