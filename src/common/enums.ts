export enum UserRole {
  ADMIN = 'admin',
  MANAGER = 'manager',
  OPERATOR = 'operator',
  VIEWER = 'viewer',
}

export enum TaskStatus {
  TODO = 'To Do',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  ON_HOLD = 'On Hold',
}

export enum PieceStatus {
  TODO = 'To Do',
  IN_PROGRESS = 'In Progress',
  COMPLETED = 'Completed',
  BLOCKED = 'Blocked',
}

export enum ResourceType {
  PERSON = 'Person',
  MACHINE = 'Machine',
}

export enum MaterialShape {
  CYLINDRICAL_BAR = 'Cylindrical Bar',
  PLATE = 'Plate',
}

export enum AlertType {
  LOW_STOCK = 'low-stock',
  CRITICAL_STOCK = 'critical-stock',
  MAINTENANCE = 'maintenance',
  TASK_OVERDUE = 'task-overdue',
}

export enum AlertSeverity {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
}

export enum NotificationType {
  PROGRESS = 'progress',
  INFO = 'info',
  WARNING = 'warning',
  SUCCESS = 'success',
}
