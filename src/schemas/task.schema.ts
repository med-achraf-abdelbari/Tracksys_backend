import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { TaskStatus } from '../common/enums';

export type TaskDocument = Task & Document;

@Schema({ timestamps: true })
export class Task {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  estimatedTime: number;

  @Prop({ default: 0 })
  spentTime: number;

  @Prop({ required: true })
  quantity: number;

  @Prop({ min: 0, max: 100, default: 0 })
  progress: number;

  @Prop({ required: true, enum: TaskStatus, default: TaskStatus.TODO })
  status: TaskStatus;

  @Prop({ type: [Types.ObjectId], ref: 'Resource', default: [] })
  resourceIds: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: 'Comment', default: [] })
  commentIds: Types.ObjectId[];

  @Prop({ type: Types.ObjectId, ref: 'Piece' })
  pieceId: Types.ObjectId;

  @Prop({ required: true })
  dueDate: Date;

  @Prop()
  actualFinishDate: Date;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;

  @Prop({ required: true, default: Date.now })
  creationDate: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
