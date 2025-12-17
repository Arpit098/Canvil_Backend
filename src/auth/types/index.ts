import { Request } from 'express';

export type JwtPayload = {
  sub: string;
  email: string;
};

export type JwtPayloadWithRt = JwtPayload & { refreshToken: string };

export interface RequestWithUser extends Request {
  user: JwtPayload;
}
