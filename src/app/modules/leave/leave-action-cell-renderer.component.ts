import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ICellRendererAngularComp } from 'ag-grid-angular';
import { ICellRendererParams } from 'ag-grid-community';

@Component({
  selector: 'app-leave-action-cell-renderer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="action-buttons">

      <button class="btn-icon btn-view" title="View Details" (click)="onView()">
        <i class="bi bi-eye"></i>
      </button>

      <button *ngIf="isPending" class="btn-icon btn-edit" title="Edit" (click)="onEdit()">
        <i class="bi bi-pencil"></i>
      </button>

      <button *ngIf="canApprove" class="btn-icon btn-approve" title="Approve" (click)="onApprove()">
        <i class="bi bi-check-lg"></i>
      </button>

      <button *ngIf="canReject && !isEmployee" class="btn-icon btn-reject" title="Reject" (click)="onReject()">
        <i class="bi bi-x-lg"></i>
      </button>

      <button *ngIf="isCancellable" class="btn-icon btn-cancel" title="Cancel" (click)="onCancel()">
        <i class="bi bi-slash-circle"></i>
      </button>

      <button *ngIf="!isEmployee" class="btn-icon btn-delete" title="Delete" (click)="onDelete()">
        <i class="bi bi-trash"></i>
      </button>

      <!-- ── Employee-only: Print & Download application form ── -->
      <button *ngIf="isEmployee" class="btn-icon btn-print" title="Print Application / अर्ज मुद्रण" (click)="onPrint()">
        <i class="bi bi-printer"></i>
      </button>

      <button *ngIf="isEmployee" class="btn-icon btn-download" title="Download Application / अर्ज डाउनलोड" (click)="onDownload()">
        <i class="bi bi-download"></i>
      </button>

    </div>
  `,
  // In both cell renderer component styles arrays:
styles: [`
  .action-buttons {
    display: flex; align-items: center; justify-content: flex-start;
    gap: 4px; height: 100%; padding: 0 4px;
  }
  .btn-icon {
    width: 28px; height: 28px; border: none; background: transparent;
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    font-size: 15px; transition: background 0.15s; padding: 0; border-radius: 4px;
    flex-shrink: 0; line-height: 1;
  }
  .btn-view           { color: #10b981; }
  .btn-view:hover     { background: rgba(16,185,129,0.12); }
  .btn-edit           { color: #3b82f6; }
  .btn-edit:hover     { background: rgba(59,130,246,0.12); }
  .btn-approve        { color: #16a34a; }
  .btn-approve:hover  { background: rgba(22,163,74,0.12); }
  .btn-reject         { color: #dc2626; }
  .btn-reject:hover   { background: rgba(220,38,38,0.12); }
  .btn-cancel         { color: #d97706; }
  .btn-cancel:hover   { background: rgba(217,119,6,0.12); }
  .btn-delete         { color: #ef4444; }
  .btn-delete:hover   { background: rgba(239,68,68,0.12); }
  .btn-print          { color: #7c3aed; }
  .btn-print:hover    { background: rgba(124,58,237,0.12); }
  .btn-download       { color: #0891b2; }
  .btn-download:hover { background: rgba(8,145,178,0.12); }
  .btn-toggle         { color: #6366f1; }
  .btn-toggle:hover   { background: rgba(99,102,241,0.12); }
  .btn-reassign       { color: #8b5cf6; }
  .btn-reassign:hover { background: rgba(139,92,246,0.12); }
  .btn-history        { color: #f59e0b; }
  .btn-history:hover  { background: rgba(245,158,11,0.12); }
`]
})
export class LeaveActionCellRendererComponent implements ICellRendererAngularComp {
  private params: any;

  private getStatusNumber(): number {
    const raw = this.params?.data?.leaveStatus;
    if (typeof raw === 'number') return raw;
    const map: Record<string, number> = {
      'Pending': 0, 'AdminApproved': 1, 'NayabApproved': 2,
      'FullyApproved': 3, 'Rejected': 4, 'Cancelled': 5
    };
    return map[raw] ?? -1;
  }

  get canApprove(): boolean {
    const role = sessionStorage.getItem('RoleName') || '';
    const s = this.getStatusNumber();
    return (role === 'Admin' && s === 0) ||
           (role === 'NayabTehsildar' && s === 1) ||
           (role === 'Tehsildar' && s === 2);
  }

  get canReject(): boolean {
    const role = sessionStorage.getItem('RoleName') || '';
    const s = this.getStatusNumber();
    return ['Admin', 'NayabTehsildar', 'Tehsildar'].includes(role) && [0, 1, 2].includes(s);
  }

  get isPending(): boolean { return this.getStatusNumber() === 0; }

  get isCancellable(): boolean {
    return !!this.params?.data?.canBeCancelled;
  }

  get isEmployee(): boolean {
    return !!this.params?.context?.isEmployee;
  }

  agInit(params: ICellRendererParams): void { this.params = params; }
  refresh(params: ICellRendererParams): boolean { this.params = params; return true; }

  private get parent(): any { return this.params?.context?.componentParent; }

  onView(): void     { this.parent?.viewDetails(this.params.data); }
  onEdit(): void     { this.parent?.editLeave(this.params.data); }
  onApprove(): void  { this.parent?.approveLeave(this.params.data); }
  onReject(): void   { this.parent?.rejectLeave(this.params.data); }
  onCancel(): void   { this.parent?.cancelLeave(this.params.data); }
  onDelete(): void   { this.parent?.deleteLeave(this.params.data); }
  onPrint(): void    { this.parent?.printApplication(this.params.data); }
  onDownload(): void { this.parent?.downloadApplication(this.params.data); }
}