import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification, NotificationDocument } from '../schemas/notification.schema';
import { CreateNotificationDto, SendNotificationDto } from './dto/notification.dto';
import { NotificationType } from '../common/enums';

@Injectable()
export class NotificationsService {
  constructor(@InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>) {}

  async create(createNotificationDto: CreateNotificationDto): Promise<Notification> {
    const notification = new this.notificationModel(createNotificationDto);
    return await notification.save();
  }

  async sendToUsers(sendNotificationDto: SendNotificationDto): Promise<Notification[]> {
    const notifications = sendNotificationDto.userIds.map(userId => ({
      title: sendNotificationDto.title,
      message: sendNotificationDto.message,
      type: sendNotificationDto.type,
      userId: new Types.ObjectId(userId),
      taskId: sendNotificationDto.taskId ? new Types.ObjectId(sendNotificationDto.taskId) : undefined,
      projectId: sendNotificationDto.projectId ? new Types.ObjectId(sendNotificationDto.projectId) : undefined,
      read: false,
      timestamp: new Date(),
    }));

    return await this.notificationModel.insertMany(notifications);
  }

  async findByUser(
    userId: string,
    page: number = 1,
    limit: number = 20,
    unread?: boolean,
  ): Promise<{ notifications: Notification[]; total: number; unreadCount: number }> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new NotFoundException('Invalid user ID');
    }

    const query: any = { userId: new Types.ObjectId(userId) };
    
    if (unread !== undefined) {
      query.read = !unread;
    }

    const total = await this.notificationModel.countDocuments(query);
    const unreadCount = await this.notificationModel.countDocuments({ 
      userId: new Types.ObjectId(userId), 
      read: false 
    });
    
    const skip = (page - 1) * limit;

    const notifications = await this.notificationModel
      .find(query)
      .populate('taskId', 'name status')
      .populate('projectId', 'name')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(limit)
      .exec();

    return { notifications, total, unreadCount };
  }

  async findOne(id: string): Promise<Notification> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid notification ID');
    }

    const notification = await this.notificationModel
      .findById(id)
      .populate('userId', 'firstName lastName email')
      .populate('taskId', 'name status')
      .populate('projectId', 'name')
      .exec();

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return notification;
  }

  async markAsRead(id: string, userId: string): Promise<Notification> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid notification ID');
    }

    const notification = await this.notificationModel
      .findOneAndUpdate(
        { _id: id, userId: new Types.ObjectId(userId) },
        { read: true },
        { new: true }
      )
      .populate('taskId', 'name status')
      .populate('projectId', 'name')
      .exec();

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return notification;
  }

  async markAllAsRead(userId: string): Promise<{ modifiedCount: number }> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new NotFoundException('Invalid user ID');
    }

    const result = await this.notificationModel
      .updateMany(
        { userId: new Types.ObjectId(userId), read: false },
        { read: true }
      )
      .exec();

    return { modifiedCount: result.modifiedCount };
  }

  async remove(id: string, userId: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid notification ID');
    }

    const result = await this.notificationModel
      .findOneAndDelete({ _id: id, userId: new Types.ObjectId(userId) })
      .exec();

    if (!result) {
      throw new NotFoundException('Notification not found');
    }
  }

  async getUnreadCount(userId: string): Promise<number> {
    if (!Types.ObjectId.isValid(userId)) {
      return 0;
    }

    return await this.notificationModel.countDocuments({
      userId: new Types.ObjectId(userId),
      read: false,
    });
  }

  async createTaskNotification(taskId: string, title: string, message: string, userIds: string[]): Promise<Notification[]> {
    const notifications = userIds.map(userId => ({
      title,
      message,
      type: NotificationType.INFO,
      taskId: new Types.ObjectId(taskId),
      userId: new Types.ObjectId(userId),
      read: false,
      timestamp: new Date(),
    }));

    return await this.notificationModel.insertMany(notifications);
  }

  async createProjectNotification(projectId: string, title: string, message: string, userIds: string[]): Promise<Notification[]> {
    const notifications = userIds.map(userId => ({
      title,
      message,
      type: NotificationType.INFO,
      projectId: new Types.ObjectId(projectId),
      userId: new Types.ObjectId(userId),
      read: false,
      timestamp: new Date(),
    }));

    return await this.notificationModel.insertMany(notifications);
  }

  async cleanupOldNotifications(daysOld: number = 30): Promise<{ deletedCount: number }> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const result = await this.notificationModel
      .deleteMany({
        timestamp: { $lt: cutoffDate },
        read: true,
      })
      .exec();

    return { deletedCount: result.deletedCount };
  }
}
