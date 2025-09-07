import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project, ProjectDocument } from '../schemas/project.schema';
import { CreateProjectDto, UpdateProjectDto, UpdateProjectProgressDto } from './dto/project.dto';

@Injectable()
export class ProjectsService {
  constructor(@InjectModel(Project.name) private projectModel: Model<ProjectDocument>) {}

  async create(createProjectDto: CreateProjectDto, createdBy: string): Promise<Project> {
    const project = new this.projectModel({
      ...createProjectDto,
      createdBy,
    });
    return project.save();
  }

  async findAll(
    page: number = 1, 
    limit: number = 50, 
    search?: string, 
    customerId?: string,
    status?: string,
    sortBy: string = 'opened',
    sortOrder: 'asc' | 'desc' = 'desc'
  ) {
    const skip = (page - 1) * limit;
    const filter: any = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    if (customerId) {
      filter.customerId = customerId;
    }

    if (status === 'open') {
      filter.isOpen = true;
    } else if (status === 'closed') {
      filter.isOpen = false;
    }

    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [projects, total] = await Promise.all([
      this.projectModel.find(filter)
        .populate('customerId', 'name email')
        .sort(sortOptions)
        .skip(skip)
        .limit(limit)
        .exec(),
      this.projectModel.countDocuments(filter).exec(),
    ]);

    return {
      projects,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const project = await this.projectModel.findById(id)
      .populate('customerId', 'name email phone address')
      .populate('pieceIds')
      .exec();

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Get related tasks for all pieces
    const tasks = []; // Would populate from tasks service

    return {
      project,
      customer: project.customerId,
      pieces: project.pieceIds,
      tasks
    };
  }

  async update(id: string, updateProjectDto: UpdateProjectDto): Promise<Project> {
    const project = await this.projectModel.findByIdAndUpdate(
      id,
      updateProjectDto,
      { new: true }
    ).populate('customerId', 'name email').exec();

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async updateProgress(id: string, updateProgressDto: UpdateProjectProgressDto): Promise<Project> {
    const project = await this.projectModel.findByIdAndUpdate(
      id,
      { progress: updateProgressDto.progress },
      { new: true }
    ).populate('customerId', 'name email').exec();

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async remove(id: string): Promise<void> {
    const result = await this.projectModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException('Project not found');
    }
  }
}
