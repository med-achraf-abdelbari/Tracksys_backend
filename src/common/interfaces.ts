export interface User {
  id: string;
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'manager' | 'operator' | 'viewer';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  projectIds: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  designPicture: string;
  designFile: string;
  customerId: string;
  pieceIds: string[];
  progress: number;
  opened: Date;
  delivery: Date;
  invoiceAmount: number;
  currency: string;
  isOpen: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Piece {
  id: string;
  reference: string;
  name: string;
  description?: string;
  designFile: string;
  designPicture: string;
  materialId: string;
  materialQuantity: number;
  quantity: number;
  progress: number;
  status: 'To Do' | 'In Progress' | 'Completed' | 'Blocked';
  taskIds: string[];
  projectId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Task {
  id: string;
  name: string;
  description: string;
  estimatedTime: number;
  spentTime: number;
  quantity: number;
  progress: number;
  status: 'To Do' | 'In Progress' | 'Completed' | 'On Hold';
  resourceIds: string[];
  commentIds: string[];
  pieceId?: string;
  dueDate: Date;
  actualFinishDate?: Date;
  createdBy: string;
  creationDate: Date;
  updatedAt: Date;
}

export interface Resource {
  id: string;
  name: string;
  type: 'Person' | 'Machine';
  taskIds: string[];
  isAvailable: boolean;
  maintenanceSchedule?: Date;
  skills?: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Material {
  id: string;
  material: string;
  type: string;
  quantity: number;
  available_length?: number;
  available_area?: number;
  min_length?: number;
  min_area?: number;
  shape: 'Cylindrical Bar' | 'Plate';
  diameter?: number;
  length?: number;
  x?: number;
  y?: number;
  thickness?: number;
  pieceIds: string[];
  last_updated: Date;
  createdAt: Date;
}

export interface Comment {
  id: string;
  taskId: string;
  authorId: string;
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Alert {
  id: string;
  type: 'low-stock' | 'critical-stock' | 'maintenance' | 'task-overdue';
  title: string;
  message: string;
  severity: 'high' | 'medium' | 'low';
  isRead: boolean;
  userId?: string;
  materialId?: string;
  taskId?: string;
  resourceId?: string;
  timestamp: Date;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'progress' | 'info' | 'warning' | 'success';
  taskId?: string;
  projectId?: string;
  userId: string;
  read: boolean;
  timestamp: Date;
}
