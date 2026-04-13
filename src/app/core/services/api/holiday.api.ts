import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClientService } from './apiClient';
import { ApiResponse } from '../../Models/leave.model';

export interface HolidayDto {
  id: string;
  date: string;  
  name: string;
  nameMr?: string;
  year: number;
}

@Injectable({ providedIn: 'root' })
export class HolidayService {
  private endpoint = 'Leave';
  // Cache: year → Set of "yyyy-MM-dd" strings
  private cache = new Map<number, Set<string>>();

  constructor(private apiClient: ApiClientService) {}

  // ── Fetch and cache holidays for a year ──────────────────────────
  async getHolidaySetForYear(year: number): Promise<Set<string>> {
    if (this.cache.has(year)) return this.cache.get(year)!;

    return new Promise((resolve) => {
      this.apiClient
        .get<ApiResponse<HolidayDto[]>>(`${this.endpoint}/holidays/${year}`)
        .subscribe({
          next: (r) => {
            const set = new Set<string>(
              r.success ? r.data.map((h) => h.date.slice(0, 10)) : []
            );
            this.cache.set(year, set);
            resolve(set);
          },
          error: () => resolve(new Set()),
        });
    });
  }

  getHolidaysByYear(year: number): Observable<ApiResponse<HolidayDto[]>> {
    return this.apiClient.get<ApiResponse<HolidayDto[]>>(
      `${this.endpoint}/holidays/${year}`
    );
  }

  createHoliday(date: string, name: string, nameMr?: string): Observable<ApiResponse<HolidayDto>> {
    return this.apiClient.post<ApiResponse<HolidayDto>>(
      `${this.endpoint}/holidays`,
      { date, name, nameMr }
    );
  }

  deleteHoliday(id: string): Observable<ApiResponse<boolean>> {
    return this.apiClient.delete<ApiResponse<boolean>>(
      `${this.endpoint}/holidays/${id}`
    );
  }

  // ── Check if a date is a non-working day (weekend OR holiday) ────
  async isNonWorkingDay(dt: Date): Promise<boolean> {
    const day = dt.getDay();
    if (day === 0 || day === 6) return true;  // Sun/Sat always off

    const year = dt.getFullYear();
    const holidays = await this.getHolidaySetForYear(year);
    return holidays.has(dt.toISOString().slice(0, 10));
  }

  clearCache(): void {
    this.cache.clear();
  }
}