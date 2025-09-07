import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Alert, AlertDocument } from '../schemas/alert.schema';
import { CreateAlertDto } from './dto/alert.dto';
import { AlertType, AlertSeverity } from '../common/enums';

@Injectable()
export class AlertsService {
  constructor(@InjectModel(Alert.name) private alertModel: Model<AlertDocument>) {}

  async create(createAlertDto: CreateAlertDto): Promise<Alert> {
    const alert = new this.alertModel({
      ...createAlertDto,
      isRead: false,
      timestamp: new Date(),
    });
    return await alert.save();
  }

  async findAll(
    type?: AlertType,
    severity?: AlertSeverity,
    unread?: boolean,
    userId?: string,
  ): Promise<Alert[]> {
    const query: any = {};

    if (type) {
      query.type = type;
    }

    if (severity) {
      query.severity = severity;
    }

    if (unread !== undefined) {
      query.isRead = !unread;
    }

    if (userId) {
      // Show global alerts and user-specific alerts
      query.$or = [
        { userId: { $exists: false } },
        { userId: new Types.ObjectId(userId) },
      ];
    }

    return await this.alertModel
      .find(query)
      .populate('userId', 'firstName lastName email')
      .populate('materialId', 'material type shape')
      .populate('taskId', 'name status')
      .populate('resourceId', 'name type')
      .sort({ timestamp: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Alert> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid alert ID');
    }

    const alert = await this.alertModel
      .findById(id)
      .populate('userId', 'firstName lastName email')
      .populate('materialId', 'material type shape')
      .populate('taskId', 'name status')
      .populate('resourceId', 'name type')
      .exec();

    if (!alert) {
      throw new NotFoundException('Alert not found');
    }

    return alert;
  }

  async markAsRead(id: string): Promise<Alert> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid alert ID');
    }

    const alert = await this.alertModel
      .findByIdAndUpdate(id, { isRead: true }, { new: true })
      .populate('userId', 'firstName lastName email')
      .populate('materialId', 'material type shape')
      .populate('taskId', 'name status')
      .populate('resourceId', 'name type')
      .exec();

    if (!alert) {
      throw new NotFoundException('Alert not found');
    }

    return alert;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid alert ID');
    }

    const result = await this.alertModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Alert not found');
    }
  }

  async getCriticalAlerts(): Promise<Alert[]> {
    return await this.alertModel
      .find({ 
        severity: AlertSeverity.HIGH,
        isRead: false 
      })
      .populate('materialId', 'material type shape')
      .populate('taskId', 'name status')
      .populate('resourceId', 'name type')
      .sort({ timestamp: -1 })
      .exec();
  }

  async getAlertCounts(): Promise<{ total: number; unread: number; critical: number; byType: any }> {
    const total = await this.alertModel.countDocuments();
    const unread = await this.alertModel.countDocuments({ isRead: false });
    const critical = await this.alertModel.countDocuments({ 
      severity: AlertSeverity.HIGH, 
      isRead: false 
    });

    const byType = await this.alertModel.aggregate([
      { $match: { isRead: false } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]);

    return { total, unread, critical, byType };
  }

  // Utility methods for creating specific alert types
  async createLowStockAlert(materialId: string, materialName: string, currentLevel: number): Promise<Alert> {
    return await this.create({
      type: AlertType.LOW_STOCK,
      title: 'Low Stock Alert',
      message: `Material "${materialName}" is running low. Current level: ${currentLevel}`,
      severity: AlertSeverity.MEDIUM,
      materialId,
    });
  }

  async createCriticalStockAlert(materialId: string, materialName: string, currentLevel: number): Promise<Alert> {
    return await this.create({
      type: AlertType.CRITICAL_STOCK,
      title: 'Critical Stock Alert',
      message: `Material "${materialName}" is critically low. Immediate restocking required. Current level: ${currentLevel}`,
      severity: AlertSeverity.HIGH,
      materialId,
    });
  }

  async createMaintenanceAlert(resourceId: string, resourceName: string, maintenanceDate: Date): Promise<Alert> {
    return await this.create({
      type: AlertType.MAINTENANCE,
      title: 'Maintenance Scheduled',
      message: `Maintenance scheduled for "${resourceName}" on ${maintenanceDate.toDateString()}`,
      severity: AlertSeverity.MEDIUM,
      resourceId,
    });
  }

  async createTaskOverdueAlert(taskId: string, taskName: string, dueDate: Date): Promise<Alert> {
    return await this.create({
      type: AlertType.TASK_OVERDUE,
      title: 'Task Overdue',
      message: `Task "${taskName}" is overdue. Due date was ${dueDate.toDateString()}`,
      severity: AlertSeverity.HIGH,
      taskId,
    });
  }

  async cleanupOldAlerts(daysOld: number = 30): Promise<{ deletedCount: number }> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await this.alertModel
      .deleteMany({
        timestamp: { $lt: cutoffDate },
        isRead: true,
      })
      .exec();

    return { deletedCount: result.deletedCount };
  }
}
