export interface PagedResult<T> {
  data: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface QueryFilter {
  sorts?: SortModel[];
  page?: number;
  pageSize?: number;
  filterString?: string;
  filters?: Record<string, any>;
  searchString?: string;
}

export interface SortModel {
  field: string;
  sort: "asc" | "desc";
}

export interface ApiResponse<T> {
  isSuccess: boolean;
  message: string;
  data: T;
  errors: string[];
}

export type PromiseResponse<T> = Promise<ApiResponse<T>>;

const configService = {
  apiVersion: "v1",
  servicePath: "mrm",
};

export const api = (path: string) =>
  `${configService.apiVersion}/${configService.servicePath}/${path}`;

export default configService;
