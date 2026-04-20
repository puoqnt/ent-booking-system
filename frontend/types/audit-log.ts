export interface AuditLogRecord {
  id: string;
  userId: string | null;
  action: string;
  tableName: string | null;
  recordId: string | null;
  oldValues: any;
  newValues: any;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  user?: {
    id: string;
    email: string;
    staff?: { fullName: string };
    doctor?: { fullName: string };
  };
}

export interface AuditLogResponse {
  success: boolean;
  data: AuditLogRecord[];
}
