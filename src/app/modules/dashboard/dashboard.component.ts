import {
  Component, OnInit, OnDestroy, HostListener, ChangeDetectorRef, ViewEncapsulation} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgApexchartsModule } from 'ng-apexcharts';
import { Subject, forkJoin, of } from 'rxjs';
import { takeUntil, finalize, catchError } from 'rxjs/operators';
import { ApiClientService } from 'src/app/core/services/api/apiClient';
import type {
  ApexAxisChartSeries, ApexChart, ApexXAxis, ApexYAxis,
  ApexDataLabels, ApexPlotOptions, ApexLegend, ApexGrid,
  ApexStroke, ApexMarkers, ApexFill, ApexTooltip, ApexNonAxisChartSeries
} from 'ng-apexcharts';
import { LanguageService } from '../../core/services/api/language.api';

export type BarLineChartOptions = {
  series: ApexAxisChartSeries; chart: ApexChart;
  xaxis: ApexXAxis; yaxis: ApexYAxis | ApexYAxis[];
  dataLabels: ApexDataLabels; plotOptions: ApexPlotOptions;
  colors: string[]; grid: ApexGrid; legend: ApexLegend;
  stroke: ApexStroke; markers: ApexMarkers;
  fill: ApexFill; tooltip: ApexTooltip;
};

export type DonutChartOptions = {
  series: ApexNonAxisChartSeries; chart: ApexChart;
  labels: string[]; colors: string[]; legend: ApexLegend;
  plotOptions: ApexPlotOptions; dataLabels: ApexDataLabels;
  tooltip: ApexTooltip;
};

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  encapsulation: ViewEncapsulation.None,
  standalone: true,
  imports: [CommonModule, NgApexchartsModule, FormsModule],
})
export class DashboardComponent implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  isLoading = true;
  loadingError: string | null = null;
  isMobileView = false;

  C = {
    navy: '#1a2a6c', crimson: '#b21f1f',
    green: '#10b981', red: '#ef4444',
    yellow: '#f59e0b', blue: '#3b82f6',
    purple: '#8b5cf6', teal: '#06b6d4',
    orange: '#f97316', gray: '#6b7280',
  };

  // ── Workforce stats ────────────────────────────────────────────
  totalEmployees = 0;
  totalDepartments = 0;
  totalDesignations = 0;

  // ── Leave stats ────────────────────────────────────────────────
  leavePending = 0;
  leaveAdminApproved = 0;
  leaveNayabApproved = 0;
  leaveFullyApproved = 0;
  leaveRejected = 0;
  leaveCancelled = 0;
  leaveTotal = 0;

  // ── Leave balance stats ────────────────────────────────────────
  totalLeaveTypes = 0;
  avgLeaveBalance = 0;
  totalLeaveBalanceRecords = 0;

  // ── Lists ──────────────────────────────────────────────────────
  pendingLeavesList: any[] = [];
  upcomingLeaves: any[] = [];
  departmentList: any[] = [];
  designationList: any[] = [];

  // ── Charts ─────────────────────────────────────────────────────
  leaveDonutChart!: DonutChartOptions;
  deptDonutChart!: DonutChartOptions;
  leaveTrendLineChart!: BarLineChartOptions;
  leaveTypeBarChart!: BarLineChartOptions;

  private allLeaveItems: any[] = [];
  private _lastDeptsRes: any = null;

  constructor(
    private api: ApiClientService,
    private cdr: ChangeDetectorRef,
    public lang: LanguageService
  ) { }

  ngOnInit(): void {
  this.checkMobileView();
  this.initEmptyCharts();
  this.loadDashboard();

  this.lang.lang$.pipe(takeUntil(this.destroy$)).subscribe(() => {
    this.initEmptyCharts();
    this.buildLeaveDonut();
    this.buildDeptDonut(this._lastDeptsRes);
    this.buildLeaveTrendChart();
    this.buildLeaveTypeBarChart();
    this.cdr.detectChanges();
  });

  // ADD — rebuild charts on theme change so grid/text colors update
  const themeObserver = new MutationObserver(() => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    this.C = isDark ? {
      navy:    '#93c5fd',
      crimson: '#fca5a5',
      green:   '#86efac',
      red:     '#fca5a5',
      yellow:  '#fcd34d',
      blue:    '#60a5fa',
      purple:  '#c4b5fd',
      teal:    '#5eead4',
      orange:  '#fdba74',
      gray:    '#6b7280',
    } : {
      navy:    '#1a2a6c',
      crimson: '#b21f1f',
      green:   '#10b981',
      red:     '#ef4444',
      yellow:  '#f59e0b',
      blue:    '#3b82f6',
      purple:  '#8b5cf6',
      teal:    '#06b6d4',
      orange:  '#f97316',
      gray:    '#6b7280',
    };
    this.initEmptyCharts();
    this.buildLeaveDonut();
    this.buildDeptDonut(this._lastDeptsRes);
    this.buildLeaveTrendChart();
    this.buildLeaveTypeBarChart();
    this.cdr.detectChanges();
  });
  themeObserver.observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
}

  ngOnDestroy(): void { this.destroy$.next(); this.destroy$.complete(); }

  @HostListener('window:resize')
  onResize(): void { this.checkMobileView(); }
  checkMobileView(): void { this.isMobileView = window.innerWidth <= 768; }

  loadDashboard(): void {
    this.isLoading = true;
    this.loadingError = null;

    forkJoin({
      employees:  this.api.getActiveEmployees().pipe(catchError(() => of(null))),
      depts:      this.api.getActiveDepartments().pipe(catchError(() => of(null))),
      pending:    this.api.getPendingLeaves().pipe(catchError(() => of(null))),
      upcoming:   this.api.get<any>('Leave/upcoming?days=14').pipe(catchError(() => of(null))),
      leaveStats: this.api.get<any>('Leave/statistics/status').pipe(catchError(() => of(null))),
      allLeaves:  this.api.filterLeaves({
        pageNumber: 1, pageSize: 500,
        sortBy: 'AppliedDate', sortDescending: true,
      }).pipe(catchError(() => of(null))),
    })
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => { this.isLoading = false; this.cdr.detectChanges(); }),
      )
      .subscribe({
        next: (r) => {
          this._lastDeptsRes = r.depts;
          this.processEmployees(r.employees);
          this.processDepartments(r.depts);
          this.processPending(r.pending);
          this.processUpcoming(r.upcoming);
          this.processLeaveStats(r.leaveStats);
          this.processAllLeaves(r.allLeaves);

          this.buildLeaveDonut();
          this.buildDeptDonut(r.depts);
          this.buildLeaveTrendChart();
          this.buildLeaveTypeBarChart();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.loadingError = err?.error?.message || 'Failed to load dashboard data.';
        },
      });
  }

  // ── Processors ─────────────────────────────────────────────────

  private processEmployees(res: any): void {
    const list = res?.data ?? res ?? [];
    this.totalEmployees = Array.isArray(list) ? list.length : (res?.data?.totalCount ?? 0);
  }

  private processDepartments(res: any): void {
    const list = res?.data ?? res ?? [];
    this.departmentList = Array.isArray(list) ? list : [];
    this.totalDepartments = this.departmentList.length;
  }

  private processPending(res: any): void {
    const list = res?.data ?? res ?? [];
    this.pendingLeavesList = Array.isArray(list) ? list.slice(0, 6) : [];
  }

  private processUpcoming(res: any): void {
    const list = res?.data ?? res ?? [];
    this.upcomingLeaves = Array.isArray(list) ? list.slice(0, 5) : [];
  }

  private processLeaveStats(res: any): void {
    const stats: Record<string, number> = res?.data ?? res ?? {};
    this.leavePending       = stats['Pending']       ?? 0;
    this.leaveAdminApproved = stats['AdminApproved'] ?? 0;
    this.leaveNayabApproved = stats['NayabApproved'] ?? 0;
    this.leaveFullyApproved = stats['FullyApproved'] ?? 0;
    this.leaveRejected      = stats['Rejected']      ?? 0;
    this.leaveCancelled     = stats['Cancelled']     ?? 0;
    this.leaveTotal =
      this.leavePending + this.leaveAdminApproved +
      this.leaveNayabApproved + this.leaveFullyApproved +
      this.leaveRejected + this.leaveCancelled;
  }

  private processAllLeaves(res: any): void {
    const items: any[] = res?.data?.items ?? res?.data ?? [];
    this.allLeaveItems = Array.isArray(items) ? items : [];
  }

  // ── Chart builders ─────────────────────────────────────────────

  private buildLeaveDonut(): void {
    this.leaveDonutChart = {
      ...this.leaveDonutChart,
      series: [
        this.leavePending,
        this.leaveAdminApproved,
        this.leaveNayabApproved,
        this.leaveFullyApproved,
        this.leaveRejected,
        this.leaveCancelled,
      ],
    };
  }

  private buildDeptDonut(res: any): void {
    const list: any[] = res?.data ?? res ?? [];
    if (!Array.isArray(list) || list.length === 0) return;
    this.deptDonutChart = {
      ...this.deptDonutChart,
      labels: list.map(d => d.name ?? d.departmentName ?? 'Dept'),
      series: list.map(d => d.employeeCount ?? d.totalEmployees ?? 1),
    };
  }

  private buildLeaveTrendChart(): void {
    const labels = this.last7Labels();
    type B = { p: number; a: number; r: number };
    const buckets: Record<string, B> =
      Object.fromEntries(labels.map(l => [l, { p: 0, a: 0, r: 0 }]));

    this.allLeaveItems.forEach(leave => {
      const lbl = new Date(leave.appliedDate)
        .toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      if (!buckets[lbl]) return;
      const s: string = leave.leaveStatusName ?? leave.leaveStatus ?? '';
      if (s === 'Pending')      buckets[lbl].p++;
      if (s === 'FullyApproved') buckets[lbl].a++;
      if (s === 'Rejected')     buckets[lbl].r++;
    });

    this.leaveTrendLineChart = {
      ...this.leaveTrendLineChart,
      series: [
        { name: this.lang.t('dashboard.series.pending'),  data: labels.map(l => buckets[l].p) },
        { name: this.lang.t('dashboard.series.approved'), data: labels.map(l => buckets[l].a) },
        { name: this.lang.t('dashboard.series.rejected'), data: labels.map(l => buckets[l].r) },
      ],
      xaxis: { ...this.leaveTrendLineChart.xaxis, categories: labels },
    };
  }

  private buildLeaveTypeBarChart(): void {
    const typeCounts: Record<string, number> = {};
    this.allLeaveItems.forEach(l => {
      const name = l.leaveTypeName ?? 'Other';
      typeCounts[name] = (typeCounts[name] ?? 0) + 1;
    });
    const labels = Object.keys(typeCounts);
    const values = Object.values(typeCounts);

    this.leaveTypeBarChart = {
      ...this.leaveTypeBarChart,
      series: [{ name: this.lang.t('dashboard.series.requests'), data: values }],
      yaxis: this.baseYAxis(this.lang.t('dashboard.series.requests')),
      xaxis: { ...this.leaveTypeBarChart.xaxis, categories: labels },
    };
  }

  initEmptyChartsPublic(): void { this.initEmptyCharts(); }

  // ── Shared chart helpers (class-level so all methods can access) ──

private baseGrid(): ApexGrid {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    borderColor: isDark ? '#374151' : '#e5e7eb',
    strokeDashArray: 3,
    padding: { top: 0, right: 10, bottom: 0, left: 10 },
  };
}

  private baseYAxis(text: string): ApexYAxis {
    return {
      title: { text, style: { color: this.C.gray, fontSize: '12px' } },
      labels: {
        style: { colors: [this.C.gray], fontSize: '11px' },
        formatter: (v: number) => Math.round(v).toString(),
      },
    };
  }

  private baseXAxis(): ApexXAxis {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  return {
    categories: this.last7Labels(),
    labels: {
      style: {
        fontSize: '12px',
        colors: Array(7).fill(isDark ? '#6b7280' : '#6b7280'),
      }
    },
  };
}

  private baseLegend(): ApexLegend {
    return {
      position: 'top', horizontalAlign: 'center',
      fontSize: '13px', fontWeight: 500,
      markers: { strokeWidth: 0, shape: 'circle' },
      itemMargin: { horizontal: 8, vertical: 4 },
    };
  }

  private initEmptyCharts(): void {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    this.leaveTrendLineChart = {
      series: [],
      chart: { type: 'line', height: 300, fontFamily: "'Inter',sans-serif", toolbar: { show: false } },
      plotOptions: {},
      dataLabels: { enabled: false },
      stroke: { width: [3, 3, 3], curve: 'smooth' },
      markers: { size: 5, strokeColors: '#fff', strokeWidth: 2, hover: { size: 7 } },
      xaxis:  this.baseXAxis(),
      yaxis:  this.baseYAxis(this.lang.t('dashboard.series.leaves')),
      colors: [this.C.yellow, this.C.green, this.C.red],
      grid:   this.baseGrid(),
      legend: this.baseLegend(),
      fill:   {},
      tooltip: { y: { formatter: (v: number) => `${v} ${this.lang.t('dashboard.chart.tooltip.leaves')}` } },
    };

    this.leaveTypeBarChart = {
      series: [],
      chart: { type: 'bar', height: 300, fontFamily: "'Inter',sans-serif", toolbar: { show: false } },
      plotOptions: { bar: { horizontal: false, columnWidth: '55%', borderRadius: 4 } },
      dataLabels: { enabled: false },
      stroke: { show: true, width: 2, colors: ['transparent'] },
      markers: { size: 0 },
      xaxis: { categories: [], labels: { style: { fontSize: '11px', colors: [] } } },
      yaxis:  this.baseYAxis(this.lang.t('dashboard.series.requests')),
      colors: [this.C.blue, this.C.purple, this.C.teal, this.C.orange,
               this.C.green, this.C.yellow, this.C.crimson],
      grid:   this.baseGrid(),
      legend: this.baseLegend(),
      fill:   { opacity: 1 },
      tooltip: { y: { formatter: (v: number) => `${v} ${this.lang.t('dashboard.chart.tooltip.requests')}` } },
    };

    this.leaveDonutChart = {
      series: [0, 0, 0, 0, 0, 0],
      chart: { type: 'donut', height: 280, fontFamily: "'Inter',sans-serif" },
      labels: [
        this.lang.t('dashboard.status.pending'),
        this.lang.t('dashboard.status.admin_approved'),
        this.lang.t('dashboard.status.nayab_approved'),
        this.lang.t('dashboard.status.fully_approved'),
        this.lang.t('dashboard.status.rejected'),
        this.lang.t('dashboard.status.cancelled'),
      ],
      colors: [this.C.yellow, this.C.blue, this.C.teal, this.C.green, this.C.red, this.C.gray],
      legend: { ...this.baseLegend(), position: 'bottom' },
      plotOptions: {
        pie: {
          donut: {
            size: '60%',
            labels: {
              show: true,
              total: {
                show: true,
                label: this.lang.t('dashboard.chart.donut.total'),
                fontSize: '14px', fontWeight: 700,
                color: isDark ? '#93c5fd' : this.C.navy,
                formatter: () => this.leaveTotal.toString(),
              },
            },
          },
        },
      },
      dataLabels: {
        enabled: true,
        formatter: (v: number) => v > 0 ? Math.round(v) + '%' : '',
        style: { fontSize: '12px', fontWeight: 'bold', colors: ['#fff'] },
      },
      tooltip: { y: { formatter: (v: number) => `${v} ${this.lang.t('dashboard.chart.tooltip.leaves')}` } },
    };

    this.deptDonutChart = {
      series: [],
      chart: { type: 'donut', height: 280, fontFamily: "'Inter',sans-serif" },
      labels: [],
      colors: [this.C.navy, this.C.blue, this.C.teal, this.C.purple,
               this.C.green, this.C.yellow, this.C.orange, this.C.crimson],
      legend: { ...this.baseLegend(), position: 'bottom' },
      plotOptions: { pie: { donut: { size: '55%' } } },
      dataLabels: {
        enabled: true,
        formatter: (v: number) => Math.round(v) + '%',
        style: { fontSize: '11px', fontWeight: 'bold', colors: ['#fff'] },
      },
      tooltip: { y: { formatter: (v: number) => `${v} ${this.lang.t('dashboard.chart.tooltip.employees')}` } },
    };
  }

  // ── Public helpers ─────────────────────────────────────────────

  statusName(status: any): string {
    if (status == null) return this.lang.t('dashboard.status.pending');
    const s = String(status);
    const map: Record<string, string> = {
      'Pending':       this.lang.t('dashboard.status.pending'),
      'AdminApproved': this.lang.t('dashboard.status.admin_approved'),
      'NayabApproved': this.lang.t('dashboard.status.nayab_approved'),
      'FullyApproved': this.lang.t('dashboard.status.fully_approved'),
      'Rejected':      this.lang.t('dashboard.status.rejected'),
      'Cancelled':     this.lang.t('dashboard.status.cancelled'),
      '0': this.lang.t('dashboard.status.pending'),
      '1': this.lang.t('dashboard.status.admin_approved'),
      '2': this.lang.t('dashboard.status.nayab_approved'),
      '3': this.lang.t('dashboard.status.fully_approved'),
      '4': this.lang.t('dashboard.status.rejected'),
      '5': this.lang.t('dashboard.status.cancelled'),
    };
    return map[s] ?? s;
  }

  statusClass(status: any): string {
    const raw = String(status ?? '');
    const key = (['0', 'Pending'].includes(raw))        ? 'pending'
      : (['1', 'AdminApproved'].includes(raw))          ? 'admin-approved'
      : (['2', 'NayabApproved'].includes(raw))          ? 'nayab-approved'
      : (['3', 'FullyApproved'].includes(raw))          ? 'approved'
      : (['4', 'Rejected'].includes(raw))               ? 'rejected'
      : (['5', 'Cancelled'].includes(raw))              ? 'cancelled'
      : 'pending';
    return `badge-${key}`;
  }

  fmt(d: string | Date): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  get Math() { return Math; }

  get leaveApproved(): number { return this.leaveFullyApproved; }

  get leaveInPipeline(): number {
    return this.leaveAdminApproved + this.leaveNayabApproved;
  }

  private last7Labels(): string[] {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    });
  }
}