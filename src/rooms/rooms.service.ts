import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Room } from './schemas/room.schema';
import { randomBytes } from 'crypto'; // Native Node.js crypto module

@Injectable()
export class RoomsService {
  constructor(@InjectModel(Room.name) private roomModel: Model<Room>) {}

  private generateInviteCode(): string {
    return randomBytes(4).toString('hex');
  }

  async create(userId: string, name: string) {
    let inviteCode = this.generateInviteCode();

    let existing = await this.roomModel.findOne({ inviteCode });
    while (existing) {
      inviteCode = this.generateInviteCode();
      existing = await this.roomModel.findOne({ inviteCode });
    }

    const newRoom = new this.roomModel({
      name,
      ownerId: new Types.ObjectId(userId),
      inviteCode,
    });

    return newRoom.save();
  }

  // 3. Find Room by Invite Code (for joining)
  async findByInviteCode(code: string) {
    const room = await this.roomModel.findOne({ inviteCode: code }).exec();
    if (!room) throw new NotFoundException('Room not found');
    return room;
  }

  // 4. Get User's Rooms (for dashboard)
  async findAllForUser(userId: string) {
    const userObjectId = new Types.ObjectId(userId);
    return this.roomModel
      .find({
        $or: [{ ownerId: userObjectId }, { members: userObjectId }],
      })
      .exec();
  }

  async joinRoom(userId: string, inviteCode: string) {
    const room = await this.roomModel.findOne({ inviteCode });
    if (!room) throw new NotFoundException('Room not found');

    const userObjectId = new Types.ObjectId(userId);

    // Check if already owner or member
    if (
      room.ownerId.equals(userObjectId) ||
      room.members.some((memberId) => memberId.equals(userObjectId))
    ) {
      return room; // Already joined, just return the room
    }

    room.members.push(userObjectId);
    return room.save();
  }

  async findOne(userId: string, roomId: string) {
    const room = await this.roomModel.findOne({ _id: roomId }).exec();
    if (!room) throw new NotFoundException('Room not found');
    return room;
  }
}
