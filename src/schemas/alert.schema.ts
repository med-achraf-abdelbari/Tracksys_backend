import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { AlertType, AlertSeverity } from '../common/enums';

export type AlertDocument = Alert & Document;

@Schema()
export class Alert {
  @Prop({ required: true, enum: AlertType })
  type: AlertType;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  message: string;

  @Prop({ required: true, enum: AlertSeverity })
  severity: AlertSeverity;

  @Prop({ default: false })
  isRead: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Material' })
  materialId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Task' })
  taskId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Resource' })
  resourceId: Types.ObjectId;

  @Prop({ required: true, default: Date.now })
  timestamp: Date;
}

export const AlertSchema = SchemaFactory.createForClass(Alert);
