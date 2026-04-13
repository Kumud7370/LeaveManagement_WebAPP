import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { EmployeeService } from '../../core/services/api/employee.api';
import { LanguageService } from '../../core/services/api/language.api';
import { EmployeeResponseDto } from '../../core/Models/employee.model';

@Component({
  selector: 'app-profile-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile-modal.component.html',
  styleUrls: ['./profile-modal.component.scss']
})
export class ProfileModalComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @Output() closed = new EventEmitter<void>();

  // ── From session storage (always available) ──────────────────
  username   = sessionStorage.getItem('username')   || '';
  email      = sessionStorage.getItem('Email')      || '';
  firstName  = sessionStorage.getItem('FirstName')  || '';
  lastName   = sessionStorage.getItem('LastName')   || '';
  role       = sessionStorage.getItem('RoleName')   || '';
  employeeId = sessionStorage.getItem('EmployeeId') || '';

  // ── From API (only if EmployeeId exists) ─────────────────────
  employee: EmployeeResponseDto | null = null;
  loading = false;

  constructor(
    private employeeService: EmployeeService,
    public  langService: LanguageService
  ) {}

  ngOnInit(): void {
    if (this.employeeId) {
      this.loading = true;
      this.employeeService.getEmployeeById(this.employeeId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next:  (emp) => { this.employee = emp; this.loading = false; },
          error: ()    => { this.loading  = false; }
        });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get initials(): string {
    const f = this.firstName.charAt(0).toUpperCase();
    const l = this.lastName.charAt(0).toUpperCase();
    return (f + l) || this.username.charAt(0).toUpperCase() || 'U';
  }

  get displayName(): string {
    const full = [this.firstName, this.lastName].filter(Boolean).join(' ');
    return full || this.username;
  }

  getRoleStyle(): string {
    const map: Record<string, string> = {
      Admin:          'background:#dbeafe;color:#1d4ed8',
      Tehsildar:      'background:#f3e8ff;color:#7c3aed',
      NayabTehsildar: 'background:#e0e7ff;color:#4338ca',
      Employee:       'background:#d1fae5;color:#065f46',
      HR:             'background:#fef9c3;color:#854d0e',
    };
    return map[this.role] ?? 'background:#f3f4f6;color:#374151';
  }

  getRoleGradient(): string {
    const map: Record<string, string> = {
      Admin:          'linear-gradient(135deg,#1d4ed8,#3b82f6)',
      Tehsildar:      'linear-gradient(135deg,#7c3aed,#a78bfa)',
      NayabTehsildar: 'linear-gradient(135deg,#4338ca,#818cf8)',
      Employee:       'linear-gradient(135deg,#065f46,#10b981)',
      HR:             'linear-gradient(135deg,#92400e,#f59e0b)',
    };
    return map[this.role] ?? 'linear-gradient(135deg,#374151,#9ca3af)';
  }

  formatDate(date: Date | string | undefined): string {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  close(): void { this.closed.emit(); }
}