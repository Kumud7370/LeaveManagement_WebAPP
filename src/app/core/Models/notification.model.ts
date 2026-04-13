export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;           // serialized as the enum name string e.g. "LeaveApplied"
  referenceId?: string;
  isRead: boolean;
  createdAt: Date | string;
  readAt?: Date | string;
}

export const NotificationType = {
  LeaveApplied:             'LeaveApplied',
  LeaveAdminApproved:       'LeaveAdminApproved',
  LeaveNayabApproved:       'LeaveNayabApproved',
  LeaveTehsildarApproved:   'LeaveTehsildarApproved',
  LeaveRejected:            'LeaveRejected',
  LeaveCancelled:           'LeaveCancelled',
  DepartmentCreated:        'DepartmentCreated',
  DepartmentUpdated:        'DepartmentUpdated',
  DepartmentDeleted:        'DepartmentDeleted',
  DepartmentStatusChanged:  'DepartmentStatusChanged',
  DesignationCreated:       'DesignationCreated',
  DesignationUpdated:       'DesignationUpdated',
  DesignationDeleted:       'DesignationDeleted',
  DesignationStatusChanged: 'DesignationStatusChanged',
  WorkloadOverloaded:       'WorkloadOverloaded',
  WorkloadOverdueTasks:     'WorkloadOverdueTasks',
  WorkloadWeeklySummary:    'WorkloadWeeklySummary',
} as const;

export type NotificationTypeKey = typeof NotificationType[keyof typeof NotificationType];