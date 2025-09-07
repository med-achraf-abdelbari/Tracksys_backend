import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Project, ProjectSchema } from '../schemas/project.schema';
import { Task, TaskSchema } from '../schemas/task.schema';
import { Resource, ResourceSchema } from '../schemas/resource.schema';
import { Material, MaterialSchema } from '../schemas/material.schema';
import { Alert, AlertSchema } from '../schemas/alert.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Project.name, schema: ProjectSchema },
      { name: Task.name, schema: TaskSchema },
      { name: Resource.name, schema: ResourceSchema },
      { name: Material.name, schema: MaterialSchema },
      { name: Alert.name, schema: AlertSchema },
    ])
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
