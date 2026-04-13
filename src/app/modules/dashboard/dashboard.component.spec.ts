import { type ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import { NgApexchartsModule } from 'ng-apexcharts';
import { FormsModule } from '@angular/forms';
import { ApiClientService } from 'src/app/core/services/api/apiClient';
import { LanguageService, Lang } from '../../core/services/api/language.api';
import { of, Subject, throwError } from 'rxjs';

// ── Mock data ────────────────────────────────────────────────────────────────

const MOCK_EMPLOYEES  = { data: Array.from({ length: 50 }, (_, i) => ({ id: `emp-${i}` })) };
const MOCK_DEPTS      = { data: [
  { name: 'Engineering', employeeCount: 20 },
  { name: 'HR',          employeeCount: 10 },
  { name: 'Finance',     employeeCount: 15 },
]};
const MOCK_PENDING    = { data: [
  { employeeName: 'Dave', employeeCode: 'E004', leaveTypeName: 'Casual Leave',
    startDate: '2026-01-10T00:00:00Z', totalDays: 2, leaveStatus: 'Pending' },
  { employeeName: 'Eve',  employeeCode: 'E005', leaveTypeName: 'Sick Leave',
    startDate: '2026-01-12T00:00:00Z', totalDays: 1, leaveStatus: 'Pending' },
]};

// Leave stats endpoint — this is what drives the counters
const MOCK_LEAVE_STATS = { data: {
  Pending: 1, AdminApproved: 1, NayabApproved: 0,
  FullyApproved: 2, Rejected: 1, Cancelled: 0,
}};

const MOCK_ALL_LEAVES = { data: { items: [
  { appliedDate: new Date().toISOString(), leaveStatusName: 'Pending',       employeeName: 'Dave',  leaveTypeName: 'Casual Leave' },
  { appliedDate: new Date().toISOString(), leaveStatusName: 'FullyApproved', employeeName: 'Eve',   leaveTypeName: 'Sick Leave'   },
  { appliedDate: new Date().toISOString(), leaveStatusName: 'Rejected',      employeeName: 'Frank', leaveTypeName: 'Casual Leave' },
  { appliedDate: new Date().toISOString(), leaveStatusName: 'FullyApproved', employeeName: 'Gina',  leaveTypeName: 'Annual Leave' },
]}};

// ── Helpers ──────────────────────────────────────────────────────────────────

/** Minimal LanguageService stub — t() returns the key so assertions stay language-agnostic */
function mockLangService(): jasmine.SpyObj<LanguageService> {
  const lang$ = new Subject<Lang>();                          // ← Lang not string
  const stub = jasmine.createSpyObj<LanguageService>(
    'LanguageService',
    ['t', 'setLang', 'initialize'],
    { lang$: lang$.asObservable(), currentLang: 'en' as Lang } // ← cast 'en' as Lang
  );
  stub.t.and.callFake((key: string) => key);
  return stub;
}

// ── Suite ────────────────────────────────────────────────────────────────────

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let mockApi: jasmine.SpyObj<ApiClientService>;
  let mockLang: jasmine.SpyObj<LanguageService>;

  beforeEach(async () => {
    mockApi = jasmine.createSpyObj<ApiClientService>('ApiClientService', [
      'getActiveEmployees',
      'getActiveDepartments',
      'getPendingLeaves',
      'filterLeaves',
      'get',
    ]);

    mockApi.getActiveEmployees  .and.returnValue(of(MOCK_EMPLOYEES));
    mockApi.getActiveDepartments.and.returnValue(of(MOCK_DEPTS));
    mockApi.getPendingLeaves    .and.returnValue(of(MOCK_PENDING));
    mockApi.filterLeaves        .and.returnValue(of(MOCK_ALL_LEAVES));
    // get() is called for 'Leave/statistics/status' and 'Leave/upcoming?days=14'
   mockApi.get.and.callFake((url: string) => {
  if (url.includes('statistics/status')) return of(MOCK_LEAVE_STATS) as any;
  return of(null) as any;
});

    mockLang = mockLangService();

    await TestBed.configureTestingModule({
      imports: [DashboardComponent, NgApexchartsModule, FormsModule],
      providers: [
        { provide: ApiClientService,  useValue: mockApi  },
        { provide: LanguageService,   useValue: mockLang },
      ],
    }).compileComponents();

    fixture   = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // ── Creation ─────────────────────────────────────────────────────────────
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ── Initial state ─────────────────────────────────────────────────────────
  it('should initialise all stat values to 0', () => {
    const fresh = new DashboardComponent(
      mockApi  as any,
      { detectChanges: () => {} } as any,
      mockLang as any,
    );
    expect(fresh.totalEmployees)          .toBe(0);
    expect(fresh.totalDepartments)        .toBe(0);
    expect(fresh.totalDesignations)       .toBe(0);
    expect(fresh.leavePending)            .toBe(0);
    expect(fresh.leaveApproved)           .toBe(0);
    expect(fresh.leaveRejected)           .toBe(0);
    expect(fresh.leaveCancelled)          .toBe(0);
    expect(fresh.leaveTotal)              .toBe(0);
    expect(fresh.totalLeaveTypes)         .toBe(0);
    expect(fresh.avgLeaveBalance)         .toBe(0);
    expect(fresh.totalLeaveBalanceRecords).toBe(0);
  });

  it('should initialise all four charts', () => {
    component.initEmptyChartsPublic();
    expect(component.leaveDonutChart)    .toBeDefined();
    expect(component.deptDonutChart)     .toBeDefined();
    expect(component.leaveTrendLineChart).toBeDefined();
    expect(component.leaveTypeBarChart)  .toBeDefined();
  });

  // ── API calls ─────────────────────────────────────────────────────────────
  it('should call all required API methods on loadDashboard()', () => {
    component.loadDashboard();
    expect(mockApi.getActiveEmployees)  .toHaveBeenCalled();
    expect(mockApi.getActiveDepartments).toHaveBeenCalled();
    expect(mockApi.getPendingLeaves)    .toHaveBeenCalled();
    expect(mockApi.filterLeaves)        .toHaveBeenCalled();
    expect(mockApi.get)                 .toHaveBeenCalled();
  });

  // ── Workforce stats ───────────────────────────────────────────────────────
  it('should set totalEmployees from getActiveEmployees response', () => {
    component.loadDashboard();
    expect(component.totalEmployees).toBe(50);
  });

  it('should set totalDepartments from getActiveDepartments response', () => {
    component.loadDashboard();
    expect(component.totalDepartments).toBe(3);
  });

  it('should populate departmentList from getActiveDepartments response', () => {
    component.loadDashboard();
    expect(component.departmentList.length)   .toBe(3);
    expect(component.departmentList[0].name)  .toBe('Engineering');
  });

  // ── Leave stats ───────────────────────────────────────────────────────────
  it('should populate pendingLeavesList from getPendingLeaves response', () => {
    component.loadDashboard();
    expect(component.pendingLeavesList.length)              .toBe(2);
    expect(component.pendingLeavesList[0].employeeName)     .toBe('Dave');
  });

  it('should calculate leave totals from Leave/statistics/status response', () => {
    component.loadDashboard();
    // Totals come from MOCK_LEAVE_STATS: P=1 AA=1 NA=0 FA=2 R=1 C=0 → total=5
    expect(component.leaveTotal)         .toBe(5);
    expect(component.leavePending)       .toBe(1);
    expect(component.leaveAdminApproved) .toBe(1);
    expect(component.leaveNayabApproved) .toBe(0);
    expect(component.leaveFullyApproved) .toBe(2);
    expect(component.leaveApproved)      .toBe(2);   // alias for leaveFullyApproved
    expect(component.leaveRejected)      .toBe(1);
    expect(component.leaveCancelled)     .toBe(0);
    expect(component.leaveInPipeline)    .toBe(1);   // AA + NA
  });

  // ── Status helpers ────────────────────────────────────────────────────────
  it('should resolve string leave status keys', () => {
    // t() is stubbed to return the key itself
    expect(component.statusName('Pending'))       .toBe('dashboard.status.pending');
    expect(component.statusName('AdminApproved')) .toBe('dashboard.status.admin_approved');
    expect(component.statusName('NayabApproved')) .toBe('dashboard.status.nayab_approved');
    expect(component.statusName('FullyApproved')) .toBe('dashboard.status.fully_approved');
    expect(component.statusName('Rejected'))      .toBe('dashboard.status.rejected');
    expect(component.statusName('Cancelled'))     .toBe('dashboard.status.cancelled');
  });

  it('should resolve numeric leave status keys', () => {
    expect(component.statusName(0)).toBe('dashboard.status.pending');
    expect(component.statusName(1)).toBe('dashboard.status.admin_approved');
    expect(component.statusName(2)).toBe('dashboard.status.nayab_approved');
    expect(component.statusName(3)).toBe('dashboard.status.fully_approved');
    expect(component.statusName(4)).toBe('dashboard.status.rejected');
    expect(component.statusName(5)).toBe('dashboard.status.cancelled');
  });

  it('should return correct CSS class for leave status', () => {
    expect(component.statusClass(0))              .toBe('badge-pending');
    expect(component.statusClass('Pending'))      .toBe('badge-pending');
    expect(component.statusClass(1))              .toBe('badge-admin-approved');
    expect(component.statusClass('AdminApproved')).toBe('badge-admin-approved');
    expect(component.statusClass(2))              .toBe('badge-nayab-approved');
    expect(component.statusClass('NayabApproved')).toBe('badge-nayab-approved');
    expect(component.statusClass(3))              .toBe('badge-approved');
    expect(component.statusClass('FullyApproved')).toBe('badge-approved');
    expect(component.statusClass(4))              .toBe('badge-rejected');
    expect(component.statusClass('Rejected'))     .toBe('badge-rejected');
    expect(component.statusClass(5))              .toBe('badge-cancelled');
    expect(component.statusClass('Cancelled'))    .toBe('badge-cancelled');
  });

  // ── Date formatter ────────────────────────────────────────────────────────
  it('should format a valid date string', () => {
    const result = component.fmt('2026-01-26T00:00:00Z');
    expect(result).toContain('Jan');
    expect(result).toContain('2026');
  });

  it('should return em-dash for empty date', () => {
    expect(component.fmt('')).toBe('—');
  });

  // ── Loading state ─────────────────────────────────────────────────────────
  it('should set isLoading to false after data loads', fakeAsync(() => {
    component.loadDashboard();
    tick();
    expect(component.isLoading).toBeFalse();
  }));

  it('should set isLoading to false even when all APIs fail', fakeAsync(() => {
    mockApi.getActiveEmployees  .and.returnValue(throwError(() => ({})));
    mockApi.getActiveDepartments.and.returnValue(throwError(() => ({})));
    mockApi.getPendingLeaves    .and.returnValue(throwError(() => ({})));
    mockApi.filterLeaves        .and.returnValue(throwError(() => ({ error: { message: 'Server error' } })));
    mockApi.get                 .and.returnValue(throwError(() => ({})));

    component.loadDashboard();
    tick();
    expect(component.isLoading).toBeFalse();
  }));

  // ── Responsive ────────────────────────────────────────────────────────────
  it('should detect mobile view correctly', () => {
    spyOnProperty(window, 'innerWidth').and.returnValue(500);
    component.checkMobileView();
    expect(component.isMobileView).toBeTrue();
  });

  it('should detect desktop view correctly', () => {
    spyOnProperty(window, 'innerWidth').and.returnValue(1200);
    component.checkMobileView();
    expect(component.isMobileView).toBeFalse();
  });
});