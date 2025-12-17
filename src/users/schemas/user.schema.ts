import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type UserDocument = HydratedDocument<User>;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  name: string;
  @Prop({ required: true, unique: true })
  googleId: string;
  @Prop({ required: true, unique: true })
  email: string;
  @Prop()
  avatarUrl?: string;
  @Prop({ exclude: true })
  hashedRefreshToken?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
