import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Request,
  Delete,
} from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { CreateRoomDto } from './dto/create-room.dto';
import { UpdateRoomDto } from './dto/update-room.dto';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomsService: RoomsService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post()
  create(@Request() req, @Body('name') name: string) {
    return this.roomsService.create(req.user.id, name);
  }

  @UseGuards(AuthGuard('jwt'))
  @Post('join')
  joinRoom(@Request() req, @Body('inviteCode') inviteCode: string) {
    return this.roomsService.joinRoom(req.user.id, inviteCode);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get()
  findAllForUser(@Request() req) {
    return this.roomsService.findAllForUser(req.user.id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  findOne(@Request() req, @Param('id') id: string) {
    return this.roomsService.findOne(req.user.id, id);
  }

  @Get('invite/:inviteCode')
  findByInviteCode(@Request() req, @Param('inviteCode') inviteCode: string) {
    return this.roomsService.findByInviteCode(inviteCode);
  }

  // @UseGuards(AuthGuard('jwt'))
  // @Get()
  // findAll(@Request() req) {
  //   return this.roomsService.findAll(req.user.id);
  // }

  // @UseGuards(AuthGuard('jwt'))
  // @Delete(':id')
  // remove(@Request() req, @Param('id') id: string) {
  //   return this.roomsService.remove(+id);
  // }
}
