import { Injectable, ForbiddenException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { JwtPayload, JwtPayloadWithRt } from './types';

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {
    this.googleClient = new OAuth2Client(
      configService.get<string>('GOOGLE_CLIENT_ID'),
    );
  }

  async verifyGoogleToken(token: string) {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: token,
        audience: this.configService.get<string>('GOOGLE_CLIENT_ID'),
      });

      const payload = ticket.getPayload();
      if (!payload)
        throw new ForbiddenException('Invalid Google Token Payload');

      return {
        email: payload.email || '',
        name: payload.name || '',
        picture: payload.picture,
        googleId: payload.sub,
      };
    } catch (error) {
      console.error('Google Verify Error:', error);
      throw new ForbiddenException('Invalid Google Token');
    }
  }

  async loginWithGoogle(token: string) {
    const googleProfile = await this.verifyGoogleToken(token);

    let user = await this.usersService.findByGoogleId(googleProfile.googleId);
    if (!user) {
      user = await this.usersService.create({
        email: googleProfile.email,
        name: googleProfile.name,
        googleId: googleProfile.googleId,
        avatarUrl: googleProfile.picture,
      });
    }

    const tokens = await this.getTokens((user as any)._id, user.email);
    await this.updateRefreshToken((user as any)._id, tokens.refreshToken);

    return {
      ...tokens,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      isAuthenticated: true,
    };
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshToken(userId, null);
  }

  async refreshTokens(userId: string, rt: string) {
    const user = await this.usersService.findOne(userId); // Assuming findOne accepts string ID

    if (!user || !user.hashedRefreshToken)
      throw new ForbiddenException('Access Denied');

    const rtMatches = await bcrypt.compare(rt, user.hashedRefreshToken);

    if (!rtMatches) throw new ForbiddenException('Access Denied');

    const tokens = await this.getTokens((user as any)._id, user.email); // Ensure ID is string
    await this.updateRefreshToken((user as any)._id, tokens.refreshToken);
    return tokens;
  }

  async updateRefreshToken(userId: string, rt: string) {
    const hash = await this.hashData(rt);
    await this.usersService.updateRefreshToken(userId, hash);
  }

  async getTokens(userId: string, email: string) {
    const [at, rt] = await Promise.all([
      this.jwtService.signAsync(
        { sub: userId, email },
        {
          secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        { sub: userId, email },
        {
          secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
          expiresIn: '7d',
        },
      ),
    ]);

    return {
      accessToken: at,
      refreshToken: rt,
    };
  }

  hashData(data: string) {
    return bcrypt.hash(data, 10);
  }
}
