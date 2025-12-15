import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, unique: true })
  googleId: string; // Used for OAuth identification
  @Prop({ required: true, unique: true })
  email: string;
  @Prop()
  avatarUrl?: string; // Optional: good for a canvas app profile
}

export const UserSchema = SchemaFactory.createForClass(User);
