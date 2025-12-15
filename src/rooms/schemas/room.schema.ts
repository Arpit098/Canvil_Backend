import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type RoomDocument = HydratedDocument<Room>;

@Schema({ timestamps: true })
export class Room {
  @Prop({ required: true })
  name: string;

  // Reference to the User who owns the room
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  ownerId: MongooseSchema.Types.ObjectId;

  // The cryptographically secure string for invites [cite: 41]
  @Prop({ required: true, unique: true })
  inviteCode: string;
}

export const RoomSchema = SchemaFactory.createForClass(Room);
