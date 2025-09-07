import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { PieceStatus } from '../common/enums';

export type PieceDocument = Piece & Document;

@Schema({ timestamps: true })
export class Piece {
  @Prop({ required: true, unique: true })
  reference: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  description: string;

  @Prop()
  designFile: string;

  @Prop()
  designPicture: string;

  @Prop({ type: Types.ObjectId, ref: 'Material', required: true })
  materialId: Types.ObjectId;

  @Prop({ required: true })
  materialQuantity: number;

  @Prop({ required: true })
  quantity: number;

  @Prop({ min: 0, max: 100, default: 0 })
  progress: number;

  @Prop({ required: true, enum: PieceStatus, default: PieceStatus.TODO })
  status: PieceStatus;

  @Prop({ type: [Types.ObjectId], ref: 'Task', default: [] })
  taskIds: Types.ObjectId[];

  @Prop({ type: Types.ObjectId, ref: 'Project', required: true })
  projectId: Types.ObjectId;
}

export const PieceSchema = SchemaFactory.createForClass(Piece);
