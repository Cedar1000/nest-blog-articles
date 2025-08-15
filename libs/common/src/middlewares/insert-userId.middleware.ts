import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

import { Request, Response, NextFunction } from 'express';

@Injectable()
export class UserIdMiddleware implements NestMiddleware {
  constructor(
    private jwtService: JwtService,
    private reflector: Reflector,
  ) {}
  async use(req: Request, res: Response, next: NextFunction) {
    const token = this.extractTokenFromHeader(req);

    if (!token) throw new UnauthorizedException('No token provided');

    try {
      // The secret should be loaded from ConfigService for security
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET, // Assumes JWT_SECRET is in your .env
      });

      console.log({ payload });
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    // The JwtAuthGuard should have already run and attached the user payload
    const user = (req as any).user;

    console.log('body', req);

    // Append the user ID (from the 'sub' claim of the JWT) to the request body
    req.body.userId = user.sub;

    if (!user || !user.sub) {
      // This case should ideally not be hit if the guard is applied correctly,
      // but it's good practice to handle it.
      throw new UnauthorizedException(
        'User information is missing from the request.',
      );
    }

    next();
  }

  private extractTokenFromHeader(request: any): string | undefined {
    console.log(request.headers);
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
