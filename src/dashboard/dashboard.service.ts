import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project } from '../schemas/project.schema';
import { Task } from '../schemas/task.schema';
import { Resource } from '../schemas/resource.schema';
import { Material } from '../schemas/material.schema';
import { Alert } from '../schemas/alert.schema';

@Injectable()
export class DashboardService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<Project>,
    @InjectModel(Task.name) private taskModel: Model<Task>,
    @InjectModel(Resource.name) private resourceModel: Model<Resource>,
    @InjectModel(Material.name) private materialModel: Model<Material>,
    @InjectModel(Alert.name) private alertModel: Model<Alert>,
  ) {}

  async getStats() {
    const [
      totalProjects,
      activeProjects,
      completedTasks,
      pendingTasks,
      availableResources,
      lowStockMaterials,
      criticalAlerts
    ] = await Promise.all([
      this.projectModel.countDocuments().exec(),
      this.projectModel.countDocuments({ isOpen: true }).exec(),
      this.taskModel.countDocuments({ status: 'Completed' }).exec(),
      this.taskModel.countDocuments({ status: { $in: ['To Do', 'In Progress'] } }).exec(),
      this.resourceModel.countDocuments({ isAvailable: true }).exec(),
      this.materialModel.countDocuments({ 
        $expr: { $lt: ['$quantity', '$min_quantity'] }
      }).exec(),
      this.alertModel.countDocuments({ 
        severity: 'high',
        isRead: false 
      }).exec(),
    ]);

    return {
      totalProjects,
      activeProjects,
      completedTasks,
      pendingTasks,
      availableResources,
      lowStockMaterials,
      criticalAlerts,
      recentActivities: [] // Would be populated with actual activity data
    };
  }

  async getProjectProgress() {
    const projects = await this.projectModel
      .find({ isOpen: true })
      .select('name progress delivery')
      .sort({ delivery: 1 })
      .limit(10)
      .exec();

    return projects.map(project => ({
      projectId: project._id,
      name: project.name,
      progress: project.progress,
      dueDate: project.delivery
    }));
  }

  async getResourceUtilization() {
    const resources = await this.resourceModel
      .find({ isAvailable: true })
      .populate('taskIds')
      .exec();

    return resources.map(resource => {
      const activeTasks = (resource.taskIds as any[]).filter(
        task => task.status === 'In Progress'
      ).length;
      
      const utilization = activeTasks > 0 ? Math.min((activeTasks / 5) * 100, 100) : 0;

      return {
        resourceId: resource._id,
        name: resource.name,
        utilization,
        activeTasks
      };
    });
  }

  async getRecentActivities(limit: number = 10) {
    // This would typically aggregate from multiple collections
    // For now, return recent tasks
    const recentTasks = await this.taskModel
      .find()
      .populate('createdBy', 'firstName lastName')
      .sort({ creationDate: -1 })
      .limit(limit)
      .exec();

    return recentTasks.map(task => ({
      id: task._id,
      type: 'task_created',
      message: `Task "${task.name}" was created`,
      user: (task.createdBy as any)?.firstName + ' ' + (task.createdBy as any)?.lastName,
      timestamp: task.creationDate
    }));
  }
}
