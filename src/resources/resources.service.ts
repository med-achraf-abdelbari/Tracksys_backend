import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Resource, ResourceDocument } from '../schemas/resource.schema';
import { CreateResourceDto, UpdateResourceDto, UpdateResourceAvailabilityDto } from './dto/resource.dto';
import { ResourceType } from '../common/enums';

@Injectable()
export class ResourcesService {
  constructor(@InjectModel(Resource.name) private resourceModel: Model<ResourceDocument>) {}

  async create(createResourceDto: CreateResourceDto): Promise<Resource> {
    const resource = new this.resourceModel(createResourceDto);
    return await resource.save();
  }

  async findAll(
    page: number = 1,
    limit: number = 50,
    search?: string,
    type?: ResourceType,
    available?: boolean,
  ): Promise<{ resources: Resource[]; total: number; page: number; totalPages: number }> {
    const query: any = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { skills: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (type) {
      query.type = type;
    }

    if (available !== undefined) {
      query.isAvailable = available;
    }

    const total = await this.resourceModel.countDocuments(query);
    const totalPages = Math.ceil(total / limit);
    const skip = (page - 1) * limit;

    const resources = await this.resourceModel
      .find(query)
      .populate('taskIds', 'name status progress dueDate')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();

    return { resources, total, page, totalPages };
  }

  async findOne(id: string): Promise<{ resource: Resource; tasks: any[] }> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid resource ID');
    }

    const resource = await this.resourceModel
      .findById(id)
      .populate('taskIds')
      .exec();

    if (!resource) {
      throw new NotFoundException('Resource not found');
    }

    return {
      resource,
      tasks: resource.taskIds,
    };
  }

  async update(id: string, updateResourceDto: UpdateResourceDto): Promise<Resource> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid resource ID');
    }

    const resource = await this.resourceModel
      .findByIdAndUpdate(id, updateResourceDto, { new: true, runValidators: true })
      .populate('taskIds', 'name status progress')
      .exec();

    if (!resource) {
      throw new NotFoundException('Resource not found');
    }

    return resource;
  }

  async updateAvailability(id: string, updateAvailabilityDto: UpdateResourceAvailabilityDto): Promise<Resource> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid resource ID');
    }

    const updateData: any = { isAvailable: updateAvailabilityDto.isAvailable };
    
    if (updateAvailabilityDto.maintenanceSchedule) {
      updateData.maintenanceSchedule = updateAvailabilityDto.maintenanceSchedule;
    }

    const resource = await this.resourceModel
      .findByIdAndUpdate(id, updateData, { new: true, runValidators: true })
      .populate('taskIds', 'name status progress')
      .exec();

    if (!resource) {
      throw new NotFoundException('Resource not found');
    }

    return resource;
  }

  async remove(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Invalid resource ID');
    }

    const result = await this.resourceModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Resource not found');
    }
  }

  async findAvailable(): Promise<Resource[]> {
    return await this.resourceModel
      .find({ isAvailable: true })
      .populate('taskIds', 'name status progress')
      .exec();
  }

  async getResourceUtilization(): Promise<any[]> {
    const resources = await this.resourceModel
      .find()
      .populate('taskIds', 'status progress')
      .exec();

    return resources.map(resource => {
      const activeTasks = resource.taskIds.filter((task: any) => 
        task.status === 'In Progress' || task.status === 'To Do'
      ).length;
      
      const totalTasks = resource.taskIds.length;
      const utilization = totalTasks > 0 ? Math.round((activeTasks / totalTasks) * 100) : 0;

      return {
        resourceId: resource._id,
        name: resource.name,
        type: resource.type,
        utilization,
        activeTasks,
        totalTasks,
        isAvailable: resource.isAvailable,
      };
    });
  }
}
