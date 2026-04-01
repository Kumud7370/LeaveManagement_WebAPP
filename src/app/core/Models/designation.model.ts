export interface DesignationResponseDto {
  designationId: string;
  designationCode: string;
  designationName: string;
  designationNameMr?: string;
  designationNameEn?: string;
  designationNameHi?: string;
  description?: string;
  level: number;
  isActive: boolean;
  employeeCount: number;
  departmentId?: string;
  departmentName?: string;
  departmentNameMr?: string;
  departmentNameEn?: string;
  departmentNameHi?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateDesignationDto {
  designationCode: string;
  designationName: string;
  designationNameMr?: string;
  designationNameEn?: string;
  designationNameHi?: string;
  description?: string;
  level: number;
  isActive?: boolean;
  departmentId?: string;
}

export interface UpdateDesignationDto {
  designationCode?: string;
  designationName?: string;
  // ── Trilingual fields — must be included so the backend receives them ──
  designationNameMr?: string;
  designationNameEn?: string;
  designationNameHi?: string;
  description?: string;
  level?: number;
  isActive?: boolean;
  // departmentId is required for update so the link is preserved/changed
  departmentId?: string;
}

export interface DesignationFilterDto {
  searchTerm?: string;
  isActive?: boolean;
  level?: number;
  minLevel?: number;
  maxLevel?: number;
  sortBy?: string;
  sortDescending?: boolean;
  pageNumber: number;
  pageSize: number;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success?: boolean;
  errors?: string[];
}

export interface PaginationDto {
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}

export interface PagedResultDto<T> {
  data: T[];
  pagination: PaginationDto;
  message?: string;
}