import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type SnapshotDocument = HydratedDocument<Snapshot>;

@Schema({ timestamps: true })
export class Snapshot {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Room', required: true })
  roomId: MongooseSchema.Types.ObjectId;

  // Storing the compressed Y.Doc binary blob
  @Prop({ type: Buffer, required: true })
  yDocBinary: Buffer;
}

export const SnapshotSchema = SchemaFactory.createForClass(Snapshot);
