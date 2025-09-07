import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { MaterialShape } from '../common/enums';

export type MaterialDocument = Material & Document;

@Schema({ timestamps: true })
export class Material {
  @Prop({ required: true })
  material: string;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  quantity: number;

  @Prop()
  available_length: number;

  @Prop()
  available_area: number;

  @Prop()
  min_length: number;

  @Prop()
  min_area: number;

  @Prop({ required: true, enum: MaterialShape })
  shape: MaterialShape;

  @Prop()
  diameter: number;

  @Prop()
  length: number;

  @Prop()
  x: number;

  @Prop()
  y: number;

  @Prop()
  thickness: number;

  @Prop({ type: [Types.ObjectId], ref: 'Piece', default: [] })
  pieceIds: Types.ObjectId[];

  @Prop({ required: true, default: Date.now })
  last_updated: Date;
}

export const MaterialSchema = SchemaFactory.createForClass(Material);
