import {
  Get,
  Post,
  Body,
  UsePipes,
  Controller,
  ValidationPipe,
  UseInterceptors,
} from '@nestjs/common';

import { MessagePattern, Payload } from '@nestjs/microservices';

import { ArticlesService } from './articles.service';

import { ArticleDto } from './dtos/article.dto';

import { CurrentUser } from '@app/common';

import { IUser } from '@app/common';

// import { AttachAuthorInterceptor } from './interceptors/attach-author/attach-author.interceptor';

import { AttachUsers } from '@app/common/interceptors/attach-users.interceptor';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @UseInterceptors(
    AttachUsers({
      userIdField: 'userId',
      attachToField: 'author',
      dataPath: 'data',
    }),
  )
  async findAll() {
    return await this.articlesService.findAll();
  }

  @Post()
  @UsePipes(ValidationPipe)
  async create(@Body() articleDto: ArticleDto, @CurrentUser() user: IUser) {
    return this.articlesService.create(articleDto, user);
  }

  @MessagePattern('like_created')
  handleLikeCreated(@Payload() data: any) {
    console.log(
      `[Like-Service] Event 'like_created' received for article: ${data}`,
    );

    this.articlesService.updateArticleLikes(data);
  }

  @MessagePattern({ cmd: 'validate_article' })
  getUsersById(@Payload() data: any) {
    console.log(
      `[Like-Service] Event 'validate_article' received for article: ${data}`,
    );

    console.log({ data });

    return this.articlesService.findOne(data);
  }
}
