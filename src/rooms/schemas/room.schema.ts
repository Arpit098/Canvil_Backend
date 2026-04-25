import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type RoomDocument = HydratedDocument<Room>;

@Schema({ timestamps: true })
export class Room {
  @Prop({ required: true })
  name: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  ownerId: Types.ObjectId;

  @Prop([{ type: MongooseSchema.Types.ObjectId, ref: 'User' }])
  members: Types.ObjectId[];

  @Prop({ required: true, unique: true })
  inviteCode: string;
}

export const RoomSchema = SchemaFactory.createForClass(Room);
