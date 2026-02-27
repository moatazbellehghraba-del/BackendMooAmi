import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { Employee } from "./Employee.schema";
import { Salon } from "./Salon.schema";
import { ServiceCategory } from "src/modules/services/dto/ServiceCategory";

export type TheserviceDocument = Theservice & Document & {
   _id: Types.ObjectId; // Explicitly define _id type
}

@Schema({timestamps: true}) 
export class Theservice {


    @Prop({ type: Types.ObjectId, ref: 'Salon', required: true })
  salon_id!: Types.ObjectId; // Change from 'Salon' to 'Types.ObjectId'

  @Prop({ required: true })
  name!: string;

  @Prop()
  description?: string;

  @Prop({ required: true })
  duration!: number; // in minutes (or whatever unit you prefer)

  @Prop({ required: true })
  price!: number;

  @Prop({ type: String, enum: ServiceCategory, required: true })
  category!: ServiceCategory;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Employee' }] , default:[]})
  employees?: Types.ObjectId[];
  @Prop({ type: Boolean, default: false })
homeService!: boolean;
@Prop({ type: String, required: false })
image?: string; // store the URL or path of the image
@Prop({ type: Boolean, default: true })
  isActive!: boolean;
}



export const TheserviceSchema = SchemaFactory.createForClass(Theservice)