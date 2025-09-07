import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CustomerDocument = Customer & Document;

@Schema({ timestamps: true })
export class Customer {
  @Prop({ required: true })
  name: string;

  @Prop()
  email: string;

  @Prop()
  phone: string;

  @Prop()
  address: string;

  @Prop({ type: [Types.ObjectId], ref: 'Project', default: [] })
  projectIds: Types.ObjectId[];
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);
