import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Task, TaskDocument } from '../schemas/task.schema';
import { 
  CreateTaskDto, 
  UpdateTaskDto, 
  UpdateTaskStatusDto, 
  UpdateTaskProgressDto,
  AssignResourcesDto 
} from './dto/task.dto';
import { TaskStatus } from '../common/enums';

@Injectable()
export class TasksService {
  constructor(@InjectModel(Task.name) private taskModel: Model<TaskDocument>) {}

  async create(createTaskDto: CreateTaskDto, createdBy: string): Promise<Task> {
    const task = new this.taskModel({
      ...createTaskDto,
      createdBy,
      creationDate: new Date(),
    });
    return task.save();
  }

  async findAll(
    page: number = 1,
    limit: number = 50,
    search?: string,
    status?: TaskStatus,
    resourceId?: string,
    pieceId?: string,
    assignedToMe?: boolean,
    dueDate?: string,
    userId?: string
  ) {
    const skip = (page - 1) * limit;
    const filter: any = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (status) {
      filter.status = status;
    }

    if (resourceId) {
      filter.resourceIds = resourceId;
    }

    if (pieceId) {
      filter.pieceId = pieceId;
    }

    if (assignedToMe && userId) {
      filter.resourceIds = userId;
    }

    if (dueDate) {
      filter.dueDate = { $lte: new Date(dueDate) };
    }

    const [tasks, total] = await Promise.all([
      this.taskModel.find(filter)
        .populate('pieceId', 'name reference')
        .populate('resourceIds', 'name type')
        .populate('createdBy', 'firstName lastName')
        .sort({ creationDate: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.taskModel.countDocuments(filter).exec(),
    ]);

    return {
      tasks,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const task = await this.taskModel.findById(id)
      .populate('pieceId')
      .populate('resourceIds', 'name type skills')
      .populate('commentIds')
      .populate('createdBy', 'firstName lastName')
      .exec();

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Get related project through piece
    const piece = task.pieceId;
    let project = null;
    if (piece && (piece as any).projectId) {
      // Would typically inject ProjectsService here for proper separation
      project = { id: (piece as any).projectId }; // Placeholder
    }

    return {
      task,
      piece: task.pieceId,
      project,
      resources: task.resourceIds,
      comments: task.commentIds
    };
  }

  async update(id: string, updateTaskDto: UpdateTaskDto): Promise<Task> {
    const task = await this.taskModel.findByIdAndUpdate(
      id,
      updateTaskDto,
      { new: true }
    ).populate('pieceId').populate('resourceIds').exec();

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async updateStatus(id: string, updateStatusDto: UpdateTaskStatusDto): Promise<Task> {
    const updateData: any = { status: updateStatusDto.status };
    
    if (updateStatusDto.status === TaskStatus.COMPLETED && updateStatusDto.actualFinishDate) {
      updateData.actualFinishDate = new Date(updateStatusDto.actualFinishDate);
      updateData.progress = 100;
    }

    const task = await this.taskModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('pieceId').populate('resourceIds').exec();

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async updateProgress(id: string, updateProgressDto: UpdateTaskProgressDto): Promise<Task> {
    const updateData: any = { progress: updateProgressDto.progress };
    
    if (updateProgressDto.spentTime !== undefined) {
      updateData.spentTime = updateProgressDto.spentTime;
    }

    // Auto-update status based on progress
    if (updateProgressDto.progress === 0) {
      updateData.status = TaskStatus.TODO;
    } else if (updateProgressDto.progress === 100) {
      updateData.status = TaskStatus.COMPLETED;
      updateData.actualFinishDate = new Date();
    } else {
      updateData.status = TaskStatus.IN_PROGRESS;
    }

    const task = await this.taskModel.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    ).populate('pieceId').populate('resourceIds').exec();

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async assignResources(id: string, assignResourcesDto: AssignResourcesDto): Promise<Task> {
    const task = await this.taskModel.findByIdAndUpdate(
      id,
      { resourceIds: assignResourcesDto.resourceIds },
      { new: true }
    ).populate('pieceId').populate('resourceIds').exec();

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async unassignResource(id: string, resourceId: string): Promise<Task> {
    const task = await this.taskModel.findByIdAndUpdate(
      id,
      { $pull: { resourceIds: resourceId } },
      { new: true }
    ).populate('pieceId').populate('resourceIds').exec();

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async remove(id: string): Promise<void> {
    const result = await this.taskModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Task not found');
    }
  }
}
