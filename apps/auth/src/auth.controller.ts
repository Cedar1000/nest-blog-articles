import {
  Body,
  Post,
  UsePipes,
  HttpCode,
  Controller,
  ValidationPipe,
} from '@nestjs/common';

import { MessagePattern, Payload } from '@nestjs/microservices';

import { AuthService } from './auth.service';

import { LoginDto } from './dtos/login.dto';
import { SignupDto } from './dtos/signup.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @UsePipes(ValidationPipe)
  signup(@Body() dto: SignupDto) {
    return this.authService.signup(dto);
  }

  @Post('login')
  @HttpCode(200)
  @UsePipes(ValidationPipe)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @MessagePattern('article_created')
  handleArticleCreated(@Payload() data: any) {
    console.log(
      `[Users-Service] Event 'article_created' received for user: ${data}`,
    );

    this.authService.updateUserArticles(data);
  }

  @MessagePattern({ cmd: 'get_users_by_ids' })
  getUsersById(@Payload() data: any) {
    console.log(
      `[Users-Service] Event 'get_users_by_ids' received for user: ${data}`,
    );

    return this.authService.getUsersByIds(data);
  }
}
