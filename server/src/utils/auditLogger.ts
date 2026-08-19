import { AuditLog } from '../models';

export interface AuditLogEntry {
  user?: string;
  action: string;
  entityType: string;
  entityId: any;
  isAIGenerated?: boolean;
  previousValue?: Record<string, any> | null;
  newValue?: Record<string, any> | null;
  metadata?: Record<string, any>;
}

export async function createAuditLog(entry: AuditLogEntry): Promise<void> {
  try {
    await AuditLog.create({
      timestamp: new Date(),
      user: entry.user || 'system',
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId,
      isAIGenerated: entry.isAIGenerated || false,
      previousValue: entry.previousValue || null,
      newValue: entry.newValue || null,
      metadata: entry.metadata || {},
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
  }
}
