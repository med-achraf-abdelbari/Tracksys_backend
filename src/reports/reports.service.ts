import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Project, ProjectDocument } from '../schemas/project.schema';
import { Task, TaskDocument } from '../schemas/task.schema';
import { Material, MaterialDocument } from '../schemas/material.schema';
import { Resource, ResourceDocument } from '../schemas/resource.schema';
import { ProjectSummaryQueryDto, MaterialUsageQueryDto, ResourcePerformanceQueryDto } from './dto/report.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Project.name) private projectModel: Model<ProjectDocument>,
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    @InjectModel(Material.name) private materialModel: Model<MaterialDocument>,
    @InjectModel(Resource.name) private resourceModel: Model<ResourceDocument>,
  ) {}

  async getProjectSummaryReport(query: ProjectSummaryQueryDto): Promise<any> {
    const dateFilter: any = {};
    
    if (query.startDate || query.endDate) {
      dateFilter.createdAt = {};
      if (query.startDate) {
        dateFilter.createdAt.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        dateFilter.createdAt.$lte = new Date(query.endDate);
      }
    }

    const projectFilter: any = { ...dateFilter };
    if (query.projectId) {
      projectFilter._id = new Types.ObjectId(query.projectId);
    }

    // Get project statistics
    const projects = await this.projectModel
      .find(projectFilter)
      .populate('customerId', 'name')
      .exec();

    const projectStats = {
      totalProjects: projects.length,
      completedProjects: projects.filter(p => p.progress === 100).length,
      inProgressProjects: projects.filter(p => p.progress > 0 && p.progress < 100).length,
      notStartedProjects: projects.filter(p => p.progress === 0).length,
      totalInvoiceAmount: projects.reduce((sum, p) => sum + (p.invoiceAmount || 0), 0),
      averageProgress: projects.length > 0 ? 
        projects.reduce((sum, p) => sum + p.progress, 0) / projects.length : 0,
    };

    // Get detailed project data
    const projectDetails = await Promise.all(
      projects.map(async (project) => {
        const tasks = await this.taskModel.find({ 
          pieceId: { $in: project.pieceIds || [] } 
        }).exec();

        const completedTasks = tasks.filter(t => t.status === 'Completed').length;
        const totalEstimatedTime = tasks.reduce((sum, t) => sum + (t.estimatedTime || 0), 0);
        const totalSpentTime = tasks.reduce((sum, t) => sum + (t.spentTime || 0), 0);

        return {
          projectId: project._id,
          name: project.name,
          customer: project.customerId,
          progress: project.progress,
          opened: project.opened,
          delivery: project.delivery,
          invoiceAmount: project.invoiceAmount,
          currency: project.currency,
          isOpen: project.isOpen,
          totalTasks: tasks.length,
          completedTasks,
          totalEstimatedTime,
          totalSpentTime,
          efficiency: totalEstimatedTime > 0 ? (totalEstimatedTime / totalSpentTime) * 100 : 0,
        };
      })
    );

    return {
      summary: projectStats,
      projects: projectDetails,
      reportGenerated: new Date(),
      dateRange: {
        startDate: query.startDate,
        endDate: query.endDate,
      },
    };
  }

  async getMaterialUsageReport(query: MaterialUsageQueryDto): Promise<any> {
    const dateFilter: any = {};
    
    if (query.startDate || query.endDate) {
      dateFilter.last_updated = {};
      if (query.startDate) {
        dateFilter.last_updated.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        dateFilter.last_updated.$lte = new Date(query.endDate);
      }
    }

    const materialFilter: any = { ...dateFilter };
    if (query.materialId) {
      materialFilter._id = new Types.ObjectId(query.materialId);
    }

    const materials = await this.materialModel
      .find(materialFilter)
      .populate('pieceIds', 'name reference projectId')
      .exec();

    const materialUsage = materials.map(material => {
      const stockLevel = this.calculateStockLevel(material);
      const usageCount = material.pieceIds?.length || 0;

      return {
        materialId: material._id,
        material: material.material,
        type: material.type,
        shape: material.shape,
        currentQuantity: material.quantity,
        availableLength: material.available_length,
        availableArea: material.available_area,
        minLength: material.min_length,
        minArea: material.min_area,
        stockLevel: stockLevel.level,
        stockPercentage: stockLevel.percentage,
        usageCount,
        lastUpdated: material.last_updated,
        projects: material.pieceIds?.map((piece: any) => ({
          pieceId: piece._id,
          pieceName: piece.name,
          pieceReference: piece.reference,
          projectId: piece.projectId,
        })) || [],
      };
    });

    const summary = {
      totalMaterials: materials.length,
      lowStockMaterials: materialUsage.filter(m => m.stockLevel === 'low').length,
      criticalStockMaterials: materialUsage.filter(m => m.stockLevel === 'critical').length,
      totalUsageInstances: materialUsage.reduce((sum, m) => sum + m.usageCount, 0),
      mostUsedMaterial: materialUsage.reduce((prev, current) => 
        prev.usageCount > current.usageCount ? prev : current, materialUsage[0]),
    };

    return {
      summary,
      materials: materialUsage,
      reportGenerated: new Date(),
      dateRange: {
        startDate: query.startDate,
        endDate: query.endDate,
      },
    };
  }

  async getResourcePerformanceReport(query: ResourcePerformanceQueryDto): Promise<any> {
    const dateFilter: any = {};
    
    if (query.startDate || query.endDate) {
      dateFilter.createdAt = {};
      if (query.startDate) {
        dateFilter.createdAt.$gte = new Date(query.startDate);
      }
      if (query.endDate) {
        dateFilter.createdAt.$lte = new Date(query.endDate);
      }
    }

    const resourceFilter: any = {};
    if (query.resourceId) {
      resourceFilter._id = new Types.ObjectId(query.resourceId);
    }

    const resources = await this.resourceModel
      .find(resourceFilter)
      .populate('taskIds')
      .exec();

    const resourcePerformance = await Promise.all(
      resources.map(async (resource) => {
        // Filter tasks by date if specified
        let tasks = resource.taskIds as any[];
        if (query.startDate || query.endDate) {
          tasks = tasks.filter(task => {
            const taskDate = new Date(task.createdAt);
            if (query.startDate && taskDate < new Date(query.startDate)) return false;
            if (query.endDate && taskDate > new Date(query.endDate)) return false;
            return true;
          });
        }

        const completedTasks = tasks.filter(t => t.status === 'Completed');
        const inProgressTasks = tasks.filter(t => t.status === 'In Progress');
        const overdueTasks = tasks.filter(t => 
          t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'Completed'
        );

        const totalEstimatedTime = tasks.reduce((sum, t) => sum + (t.estimatedTime || 0), 0);
        const totalSpentTime = tasks.reduce((sum, t) => sum + (t.spentTime || 0), 0);
        const averageProgress = tasks.length > 0 ? 
          tasks.reduce((sum, t) => sum + (t.progress || 0), 0) / tasks.length : 0;

        const efficiency = totalEstimatedTime > 0 ? (totalEstimatedTime / totalSpentTime) * 100 : 0;
        const utilization = tasks.length > 0 ? 
          (inProgressTasks.length + completedTasks.length) / tasks.length * 100 : 0;

        return {
          resourceId: resource._id,
          name: resource.name,
          type: resource.type,
          isAvailable: resource.isAvailable,
          skills: resource.skills,
          maintenanceSchedule: resource.maintenanceSchedule,
          totalTasks: tasks.length,
          completedTasks: completedTasks.length,
          inProgressTasks: inProgressTasks.length,
          overdueTasks: overdueTasks.length,
          totalEstimatedTime,
          totalSpentTime,
          averageProgress: Math.round(averageProgress),
          efficiency: Math.round(efficiency),
          utilization: Math.round(utilization),
          taskDetails: tasks.map(task => ({
            taskId: task._id,
            name: task.name,
            status: task.status,
            progress: task.progress,
            estimatedTime: task.estimatedTime,
            spentTime: task.spentTime,
            dueDate: task.dueDate,
          })),
        };
      })
    );

    const summary = {
      totalResources: resources.length,
      availableResources: resources.filter(r => r.isAvailable).length,
      unavailableResources: resources.filter(r => !r.isAvailable).length,
      averageUtilization: resourcePerformance.length > 0 ? 
        resourcePerformance.reduce((sum, r) => sum + r.utilization, 0) / resourcePerformance.length : 0,
      averageEfficiency: resourcePerformance.length > 0 ? 
        resourcePerformance.reduce((sum, r) => sum + r.efficiency, 0) / resourcePerformance.length : 0,
      topPerformer: resourcePerformance.reduce((prev, current) => 
        prev.efficiency > current.efficiency ? prev : current, resourcePerformance[0]),
    };

    return {
      summary,
      resources: resourcePerformance,
      reportGenerated: new Date(),
      dateRange: {
        startDate: query.startDate,
        endDate: query.endDate,
      },
    };
  }

  private calculateStockLevel(material: any): { level: string; percentage: number } {
    let stockPercentage = 100;

    if (material.shape === 'Cylindrical Bar' && material.min_length && material.available_length !== undefined) {
      stockPercentage = material.min_length > 0 ? (material.available_length / material.min_length) * 100 : 100;
    } else if (material.shape === 'Plate' && material.min_area && material.available_area !== undefined) {
      stockPercentage = material.min_area > 0 ? (material.available_area / material.min_area) * 100 : 100;
    }

    let level = 'normal';
    if (stockPercentage <= 50) {
      level = 'critical';
    } else if (stockPercentage <= 100) {
      level = 'low';
    }

    return { level, percentage: Math.round(stockPercentage) };
  }
}
