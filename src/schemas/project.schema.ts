import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProjectDocument = Project & Document;

@Schema({ timestamps: true })
export class Project {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop()
  designPicture: string;

  @Prop()
  designFile: string;

  @Prop({ type: Types.ObjectId, ref: 'Customer', required: true })
  customerId: Types.ObjectId;

  @Prop({ type: [Types.ObjectId], ref: 'Piece', default: [] })
  pieceIds: Types.ObjectId[];

  @Prop({ min: 0, max: 100, default: 0 })
  progress: number;

  @Prop({ required: true })
  opened: Date;

  @Prop({ required: true })
  delivery: Date;

  @Prop({ required: true })
  invoiceAmount: number;

  @Prop({ required: true, default: 'USD' })
  currency: string;

  @Prop({ default: true })
  isOpen: boolean;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  createdBy: Types.ObjectId;
}

export const ProjectSchema = SchemaFactory.createForClass(Project);
