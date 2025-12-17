import {
  Controller,
  Get,
  Req,
  UseGuards,
  Res,
  Post,
  HttpCode,
  HttpStatus,
  Body,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RtGuard } from './guards/rt.guard';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RequestWithUser, JwtPayloadWithRt } from './types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('google')
  @HttpCode(HttpStatus.OK)
  async googleLogin(@Body() body: { token: string }) {
    return this.authService.loginWithGoogle(body.token);
  }

  @Post('refresh')
  @UseGuards(RtGuard)
  @HttpCode(HttpStatus.OK)
  refreshTokens(@Req() req) {
    const user = req.user as JwtPayloadWithRt;
    return this.authService.refreshTokens(user.sub, user.refreshToken);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req) {
    await this.authService.logout(req.user.sub);
  }
}
