import {
  Get,
  Body,
  Post,
  Query,
  UsePipes,
  UseGuards,
  Controller,
  ValidationPipe,
} from '@nestjs/common';

import { LikesService } from './likes.service';

import { LikeDto } from './dtos/like.dto';

import { CurrentUser } from '@app/common';

import { IUser } from '@app/common';

// Guards
import { CheckDuplicateLikeGuard } from './guards/check-duplicate-likes.guard';

import { UseInterceptors } from '@nestjs/common';

import { AttachUsers } from '@app/common/interceptors/attach-users.interceptor';

@Controller('likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @Get()
  @UseInterceptors(
    AttachUsers({
      userIdField: 'userId',
      attachToField: 'user',
      dataPath: 'data',
    }),
  )
  async findAll(@Query() query: any) {
    return this.likesService.getAll(query);
  }

  @Post()
  @UsePipes(ValidationPipe)
  @UseGuards(CheckDuplicateLikeGuard)
  async create(@Body() likeDto: LikeDto, @CurrentUser() user: IUser) {
    return this.likesService.create(likeDto, user);
  }
}
