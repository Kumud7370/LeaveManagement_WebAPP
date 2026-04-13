// import {
//   Component, OnInit, OnDestroy, HostListener,
//   ChangeDetectionStrategy, ChangeDetectorRef, ElementRef, NgZone
// } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { Router } from '@angular/router';
// import { NotificationApiService } from '../../core/services/api/notification.api';
// import { NotificationItem } from '../../core/Models/notification.model';

// interface Toast {
//   id: number;
//   title: string;
//   message: string;
//   type: string;
//   visible: boolean;
// }

// @Component({
//   selector: 'app-notification-bell',
//   standalone: true,
//   imports: [CommonModule],
//   changeDetection: ChangeDetectionStrategy.OnPush,
//   templateUrl: './notification-bell-component.html',
//   styleUrls: ['./notification-bell-component.scss']
// })
// export class NotificationBellComponent implements OnInit, OnDestroy {

//   notifications: NotificationItem[] = [];
//   unreadCount = 0;
//   isOpen = false;
//   loading = false;
//   markingAll = false;

//   toasts: Toast[] = [];
//   private toastCounter = 0;

//   private pollTimer: ReturnType<typeof setInterval> | null = null;
//   private readonly POLL_MS = 10_000;
//   private isFirstLoad = true;
//   private toastedIds = new Set<string>();

//   constructor(
//     private api: NotificationApiService,
//     private router: Router,
//     private cdr: ChangeDetectorRef,
//     private elRef: ElementRef,
//     private ngZone: NgZone,
//   ) {}

//   ngOnInit(): void {
//     this.fetchUnreadCount();
//     this.startPolling();
//   }

//   ngOnDestroy(): void {
//     this.stopPolling();
//   }

//   @HostListener('document:click', ['$event'])
//   onDocumentClick(e: MouseEvent): void {
//     if (!this.elRef.nativeElement.contains(e.target)) {
//       this.isOpen = false;
//       this.cdr.markForCheck();
//     }
//   }

//   // ── Polling ────────────────────────────────────────────────────

//   private startPolling(): void {
//     this.ngZone.runOutsideAngular(() => {
//       this.pollTimer = setInterval(() => {
//         this.ngZone.run(() => this.pollCycle());
//       }, this.POLL_MS);
//     });
//   }

//   private stopPolling(): void {
//     if (this.pollTimer) {
//       clearInterval(this.pollTimer);
//       this.pollTimer = null;
//     }
//   }

//   private pollCycle(): void {
//     const token = sessionStorage.getItem('token');
//     if (!token) return;

//     this.api.getMyNotifications(50).subscribe({
//       next: r => {
//         if (!r?.success || !r.data) return;
//         const items = r.data;
//         const newCount = items.filter(n => !n.isRead).length;

//         if (this.isFirstLoad) {
//           items.filter(n => !n.isRead).forEach(n => this.toastedIds.add(n.id));
//           this.isFirstLoad = false;
//         } else {
//           const fresh = items.filter(n => !n.isRead && !this.toastedIds.has(n.id));
//           fresh.slice(0, 3).forEach(n => {
//             this.toastedIds.add(n.id);
//             this.addToast(n.title, n.message, n.type);
//           });
//         }

//         this.unreadCount = newCount;
//         if (this.isOpen) this.notifications = items;
//         this.cdr.markForCheck();
//       },
//       error: () => {}
//     });
//   }

//   // ── Fetch ──────────────────────────────────────────────────────

//   fetchUnreadCount(): void {
//     const token = sessionStorage.getItem('token');
//     if (!token) return;
//     this.api.getUnreadCount().subscribe({
//       next: r => {
//         if (r?.success) {
//           this.unreadCount = r.data?.unreadCount ?? 0;
//           this.cdr.markForCheck();
//         }
//       },
//       error: () => {}
//     });
//   }

//   // ── Toast ──────────────────────────────────────────────────────

//   private addToast(title: string, message: string, type: string): void {
//     const id = ++this.toastCounter;
//     this.toasts.push({ id, title, message, type, visible: false });
//     this.cdr.markForCheck();

//     requestAnimationFrame(() => {
//       const t = this.toasts.find(x => x.id === id);
//       if (t) { t.visible = true; this.cdr.markForCheck(); }
//     });

//     setTimeout(() => this.removeToast(id), 5000);
//   }

//   removeToast(id: number): void {
//     const toast = this.toasts.find(t => t.id === id);
//     if (!toast) return;
//     toast.visible = false;
//     this.cdr.markForCheck();
//     setTimeout(() => {
//       this.toasts = this.toasts.filter(t => t.id !== id);
//       this.cdr.markForCheck();
//     }, 350);
//   }

//   navigateFromToast(toast: Toast): void {
//     this.removeToast(toast.id);
//     this.navigateToReference({
//       id: '', title: toast.title, message: toast.message,
//       type: toast.type, isRead: true, createdAt: new Date()
//     });
//   }

//   // ── Panel ──────────────────────────────────────────────────────

//   toggleOpen(): void {
//     this.isOpen = !this.isOpen;
//     if (this.isOpen) this.loadNotifications(true);
//     this.cdr.markForCheck();
//   }

//   loadNotifications(showLoader = true): void {
//     if (showLoader) { this.loading = true; this.cdr.markForCheck(); }
//     this.api.getMyNotifications(50).subscribe({
//       next: r => {
//         this.loading = false;
//         if (r?.success && r.data) {
//           this.notifications = r.data;
//           this.unreadCount = r.data.filter(n => !n.isRead).length;
//           r.data.filter(n => !n.isRead).forEach(n => this.toastedIds.add(n.id));
//         }
//         this.cdr.markForCheck();
//       },
//       error: () => { this.loading = false; this.cdr.markForCheck(); }
//     });
//   }

//   markRead(n: NotificationItem, e: MouseEvent): void {
//     e.stopPropagation();
//     if (n.isRead) return;
//     this.api.markAsRead(n.id).subscribe({
//       next: r => {
//         if (r?.success) {
//           n.isRead = true;
//           this.unreadCount = Math.max(0, this.unreadCount - 1);
//           this.cdr.markForCheck();
//         }
//       }
//     });
//   }

//   markAllRead(): void {
//     this.markingAll = true;
//     this.cdr.markForCheck();
//     this.api.markAllAsRead().subscribe({
//       next: () => {
//         this.notifications.forEach(n => n.isRead = true);
//         this.unreadCount = 0;
//         this.markingAll = false;
//         this.cdr.markForCheck();
//       },
//       error: () => { this.markingAll = false; this.cdr.markForCheck(); }
//     });
//   }

//   deleteOne(n: NotificationItem, e: MouseEvent): void {
//     e.stopPropagation();
//     this.api.deleteNotification(n.id).subscribe({
//       next: r => {
//         if (r?.success) {
//           this.notifications = this.notifications.filter(x => x.id !== n.id);
//           if (!n.isRead) this.unreadCount = Math.max(0, this.unreadCount - 1);
//           this.cdr.markForCheck();
//         }
//       }
//     });
//   }

//   clearRead(): void {
//     this.api.clearReadNotifications().subscribe({
//       next: r => {
//         if (r?.success) {
//           this.notifications = this.notifications.filter(n => !n.isRead);
//           this.cdr.markForCheck();
//         }
//       }
//     });
//   }

//   // ── Navigation ─────────────────────────────────────────────────

//   navigateToReference(n: NotificationItem): void {
//     this.markRead(n, new MouseEvent('click'));
//     this.isOpen = false;

//     switch (n.type) {
//       case 'LeaveApplied':
//       case 'LeaveAdminApproved':
//       case 'LeaveNayabApproved':
//       case 'LeaveTehsildarApproved':
//       case 'LeaveRejected':
//       case 'LeaveCancelled':
//         this.router.navigate(['/leave/list']); break;

//       case 'DepartmentCreated':
//       case 'DepartmentUpdated':
//       case 'DepartmentDeleted':
//       case 'DepartmentStatusChanged':
//         this.router.navigate(['/departments']); break;

//       case 'DesignationCreated':
//       case 'DesignationUpdated':
//       case 'DesignationDeleted':
//       case 'DesignationStatusChanged':
//         this.router.navigate(['/designations']); break;

//       case 'WorkloadWeeklySummary':
//       case 'WorkloadOverloaded':
//       case 'WorkloadOverdueTasks':
//       default:
//         this.router.navigate(['/dashboard']);
//     }

//     this.cdr.markForCheck();
//   }

//   // ── Icon & colour maps ─────────────────────────────────────────

//   getTypeIcon(type: string): string {
//     const map: Record<string, string> = {
//       'LeaveApplied':             'bi-calendar2-plus',
//       'LeaveAdminApproved':       'bi-calendar2-check',
//       'LeaveNayabApproved':       'bi-calendar2-check',
//       'LeaveTehsildarApproved':   'bi-calendar2-check',
//       'LeaveRejected':            'bi-calendar2-x',
//       'LeaveCancelled':           'bi-calendar2-minus',
//       'DepartmentCreated':        'bi-diagram-3-fill',
//       'DepartmentUpdated':        'bi-diagram-3',
//       'DepartmentDeleted':        'bi-trash3',
//       'DepartmentStatusChanged':  'bi-toggle-on',
//       'DesignationCreated':       'bi-award-fill',
//       'DesignationUpdated':       'bi-award',
//       'DesignationDeleted':       'bi-trash3',
//       'DesignationStatusChanged': 'bi-toggle-on',
//       'WorkloadWeeklySummary':    'bi-bar-chart-fill',
//       'WorkloadOverloaded':       'bi-exclamation-triangle-fill',
//       'WorkloadOverdueTasks':     'bi-clock-history',
//     };
//     return map[type] ?? 'bi-bell';
//   }

//   getTypeColor(type: string): string {
//     const map: Record<string, string> = {
//       'LeaveApplied':             '#3b82f6',
//       'LeaveAdminApproved':       '#10b981',
//       'LeaveNayabApproved':       '#6366f1',
//       'LeaveTehsildarApproved':   '#10b981',
//       'LeaveRejected':            '#ef4444',
//       'LeaveCancelled':           '#9ca3af',
//       'DepartmentCreated':        '#0ea5e9',
//       'DepartmentUpdated':        '#6366f1',
//       'DepartmentDeleted':        '#ef4444',
//       'DepartmentStatusChanged':  '#f59e0b',
//       'DesignationCreated':       '#0ea5e9',
//       'DesignationUpdated':       '#6366f1',
//       'DesignationDeleted':       '#ef4444',
//       'DesignationStatusChanged': '#f59e0b',
//       'WorkloadWeeklySummary':    '#3b82f6',
//       'WorkloadOverloaded':       '#ef4444',
//       'WorkloadOverdueTasks':     '#f59e0b',
//     };
//     return map[type] ?? '#3b82f6';
//   }

//   timeAgo(date: Date | string): string {
//     const diffMs  = Date.now() - new Date(date).getTime();
//     const diffMin = Math.floor(diffMs / 60_000);
//     if (diffMin < 1)  return 'Just now';
//     if (diffMin < 60) return `${diffMin}m ago`;
//     const diffH = Math.floor(diffMin / 60);
//     if (diffH < 24)   return `${diffH}h ago`;
//     const diffD = Math.floor(diffH / 24);
//     if (diffD < 7)    return `${diffD}d ago`;
//     return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
//   }

//   get unreadLabel(): string {
//     return this.unreadCount > 99 ? '99+' : String(this.unreadCount);
//   }
// }


// src/app/modules/notification/notification-bell-component.ts

import {
  Component, OnInit, OnDestroy, HostListener,
  ChangeDetectionStrategy, ChangeDetectorRef, ElementRef, NgZone
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationApiService } from '../../core/services/api/notification.api';
import { NotificationItem } from '../../core/Models/notification.model';

interface Toast {
  id: number;
  title: string;
  message: string;
  type: string;
  visible: boolean;
}

@Component({
  selector: 'app-notification-bell',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './notification-bell-component.html',
  styleUrls: ['./notification-bell-component.scss']
})
export class NotificationBellComponent implements OnInit, OnDestroy {

  notifications: NotificationItem[] = [];
  unreadCount = 0;
  isOpen = false;
  loading = false;
  markingAll = false;

  toasts: Toast[] = [];
  private toastCounter = 0;

  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private readonly POLL_MS = 10_000;
  private isFirstLoad = true;
  private toastedIds = new Set<string>();

  constructor(
    private api: NotificationApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private elRef: ElementRef,
    private ngZone: NgZone,
  ) {}

  ngOnInit(): void {
    this.fetchUnreadCount();
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent): void {
    if (!this.elRef.nativeElement.contains(e.target)) {
      this.isOpen = false;
      this.cdr.markForCheck();
    }
  }

  // ── Polling ────────────────────────────────────────────────────

  private startPolling(): void {
    this.ngZone.runOutsideAngular(() => {
      this.pollTimer = setInterval(() => {
        this.ngZone.run(() => this.pollCycle());
      }, this.POLL_MS);
    });
  }

  private stopPolling(): void {
    if (this.pollTimer) {
      clearInterval(this.pollTimer);
      this.pollTimer = null;
    }
  }

  private pollCycle(): void {
    const token = sessionStorage.getItem('token');
    if (!token) return;

    // Backend returns plain NotificationItem[] — no .data wrapper
    this.api.getMyNotifications(50).subscribe({
      next: (items: NotificationItem[]) => {
        if (!items) return;
        const newCount = items.filter(n => !n.isRead).length;

        if (this.isFirstLoad) {
          // Seed known IDs — don't toast notifications that already existed
          items.filter(n => !n.isRead).forEach(n => this.toastedIds.add(n.id));
          this.isFirstLoad = false;
        } else {
          const fresh = items.filter(n => !n.isRead && !this.toastedIds.has(n.id));
          fresh.slice(0, 3).forEach(n => {
            this.toastedIds.add(n.id);
            this.addToast(n.title, n.message, n.type);
          });
        }

        this.unreadCount = newCount;
        if (this.isOpen) this.notifications = items;
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  // ── Fetch ──────────────────────────────────────────────────────

  fetchUnreadCount(): void {
    const token = sessionStorage.getItem('token');
    if (!token) return;

    // Backend returns { unreadCount: number } — no .data wrapper
    this.api.getUnreadCount().subscribe({
      next: r => {
        this.unreadCount = r?.unreadCount ?? 0;
        this.cdr.markForCheck();
      },
      error: () => {}
    });
  }

  // ── Toast ──────────────────────────────────────────────────────

  private addToast(title: string, message: string, type: string): void {
    const id = ++this.toastCounter;
    this.toasts.push({ id, title, message, type, visible: false });
    this.cdr.markForCheck();

    requestAnimationFrame(() => {
      const t = this.toasts.find(x => x.id === id);
      if (t) { t.visible = true; this.cdr.markForCheck(); }
    });

    setTimeout(() => this.removeToast(id), 5000);
  }

  removeToast(id: number): void {
    const toast = this.toasts.find(t => t.id === id);
    if (!toast) return;
    toast.visible = false;
    this.cdr.markForCheck();
    setTimeout(() => {
      this.toasts = this.toasts.filter(t => t.id !== id);
      this.cdr.markForCheck();
    }, 350);
  }

  navigateFromToast(toast: Toast): void {
    this.removeToast(toast.id);
    this.navigateToReference({
      id: '', title: toast.title, message: toast.message,
      type: toast.type, isRead: true, createdAt: new Date()
    });
  }

  // ── Panel ──────────────────────────────────────────────────────

  toggleOpen(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) this.loadNotifications(true);
    this.cdr.markForCheck();
  }

  loadNotifications(showLoader = true): void {
    if (showLoader) { this.loading = true; this.cdr.markForCheck(); }

    // Backend returns plain NotificationItem[] — no .data wrapper
    this.api.getMyNotifications(50).subscribe({
      next: (items: NotificationItem[]) => {
        this.loading = false;
        this.notifications = items ?? [];
        this.unreadCount = this.notifications.filter(n => !n.isRead).length;
        this.notifications.filter(n => !n.isRead).forEach(n => this.toastedIds.add(n.id));
        this.cdr.markForCheck();
      },
      error: () => { this.loading = false; this.cdr.markForCheck(); }
    });
  }

  markRead(n: NotificationItem, e: MouseEvent): void {
    e.stopPropagation();
    if (n.isRead) return;

    // Backend returns 204 NoContent — just update UI optimistically
    n.isRead = true;
    this.unreadCount = Math.max(0, this.unreadCount - 1);
    this.cdr.markForCheck();

    this.api.markAsRead(n.id).subscribe({ error: () => {} });
  }

  markAllRead(): void {
    this.markingAll = true;
    this.cdr.markForCheck();

    // Backend returns 204 NoContent — update UI optimistically
    this.api.markAllAsRead().subscribe({
      next: () => {
        this.notifications.forEach(n => n.isRead = true);
        this.unreadCount = 0;
        this.markingAll = false;
        this.cdr.markForCheck();
      },
      error: () => { this.markingAll = false; this.cdr.markForCheck(); }
    });
  }

  deleteOne(n: NotificationItem, e: MouseEvent): void {
    e.stopPropagation();

    // Backend returns 204 NoContent — update UI optimistically
    this.notifications = this.notifications.filter(x => x.id !== n.id);
    if (!n.isRead) this.unreadCount = Math.max(0, this.unreadCount - 1);
    this.cdr.markForCheck();

    this.api.deleteNotification(n.id).subscribe({ error: () => {} });
  }

  clearRead(): void {
    const readIds = this.notifications.filter(n => n.isRead).map(n => n.id);
    this.notifications = this.notifications.filter(n => !n.isRead);
    this.cdr.markForCheck();

    // Fire-and-forget each delete
    readIds.forEach(id => this.api.deleteNotification(id).subscribe({ error: () => {} }));
  }

  // ── Navigation ─────────────────────────────────────────────────

  navigateToReference(n: NotificationItem): void {
    this.markRead(n, new MouseEvent('click'));
    this.isOpen = false;

    switch (n.type) {
      case 'LeaveApplied':
      case 'LeaveAdminApproved':
      case 'LeaveNayabApproved':
      case 'LeaveTehsildarApproved':
      case 'LeaveRejected':
      case 'LeaveCancelled':
        this.router.navigate(['/leave/list']); break;

      case 'DepartmentCreated':
      case 'DepartmentUpdated':
      case 'DepartmentDeleted':
      case 'DepartmentStatusChanged':
        this.router.navigate(['/departments']); break;

      case 'DesignationCreated':
      case 'DesignationUpdated':
      case 'DesignationDeleted':
      case 'DesignationStatusChanged':
        this.router.navigate(['/designations']); break;

      case 'WorkloadWeeklySummary':
      case 'WorkloadOverloaded':
      case 'WorkloadOverdueTasks':
      default:
        this.router.navigate(['/dashboard']);
    }

    this.cdr.markForCheck();
  }

  // ── Icon & colour maps ─────────────────────────────────────────

  getTypeIcon(type: string): string {
    const map: Record<string, string> = {
      'LeaveApplied':             'bi-calendar2-plus',
      'LeaveAdminApproved':       'bi-calendar2-check',
      'LeaveNayabApproved':       'bi-calendar2-check',
      'LeaveTehsildarApproved':   'bi-calendar2-check',
      'LeaveRejected':            'bi-calendar2-x',
      'LeaveCancelled':           'bi-calendar2-minus',
      'DepartmentCreated':        'bi-diagram-3-fill',
      'DepartmentUpdated':        'bi-diagram-3',
      'DepartmentDeleted':        'bi-trash3',
      'DepartmentStatusChanged':  'bi-toggle-on',
      'DesignationCreated':       'bi-award-fill',
      'DesignationUpdated':       'bi-award',
      'DesignationDeleted':       'bi-trash3',
      'DesignationStatusChanged': 'bi-toggle-on',
      'WorkloadWeeklySummary':    'bi-bar-chart-fill',
      'WorkloadOverloaded':       'bi-exclamation-triangle-fill',
      'WorkloadOverdueTasks':     'bi-clock-history',
    };
    return map[type] ?? 'bi-bell';
  }

  getTypeColor(type: string): string {
    const map: Record<string, string> = {
      'LeaveApplied':             '#3b82f6',
      'LeaveAdminApproved':       '#10b981',
      'LeaveNayabApproved':       '#6366f1',
      'LeaveTehsildarApproved':   '#10b981',
      'LeaveRejected':            '#ef4444',
      'LeaveCancelled':           '#9ca3af',
      'DepartmentCreated':        '#0ea5e9',
      'DepartmentUpdated':        '#6366f1',
      'DepartmentDeleted':        '#ef4444',
      'DepartmentStatusChanged':  '#f59e0b',
      'DesignationCreated':       '#0ea5e9',
      'DesignationUpdated':       '#6366f1',
      'DesignationDeleted':       '#ef4444',
      'DesignationStatusChanged': '#f59e0b',
      'WorkloadWeeklySummary':    '#3b82f6',
      'WorkloadOverloaded':       '#ef4444',
      'WorkloadOverdueTasks':     '#f59e0b',
    };
    return map[type] ?? '#3b82f6';
  }

  timeAgo(date: Date | string): string {
    const diffMs  = Date.now() - new Date(date).getTime();
    const diffMin = Math.floor(diffMs / 60_000);
    if (diffMin < 1)  return 'Just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24)   return `${diffH}h ago`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 7)    return `${diffD}d ago`;
    return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  }

  get unreadLabel(): string {
    return this.unreadCount > 99 ? '99+' : String(this.unreadCount);
  }
}