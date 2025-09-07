import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ResourceType } from '../common/enums';

export type ResourceDocument = Resource & Document;

@Schema({ timestamps: true })
export class Resource {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ResourceType })
  type: ResourceType;

  @Prop({ type: [Types.ObjectId], ref: 'Task', default: [] })
  taskIds: Types.ObjectId[];

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop()
  maintenanceSchedule: Date;

  @Prop({ type: [String] })
  skills: string[];
}

export const ResourceSchema = SchemaFactory.createForClass(Resource);
