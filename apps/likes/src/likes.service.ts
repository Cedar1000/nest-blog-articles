import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';

import { Model } from 'mongoose';

import { Like, LikeDocument } from './schemas/like.schema';

import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

import { LikeDto } from './dtos/like.dto';
import { IUser } from '@app/common';

@Injectable()
export class LikesService {
  constructor(
    @InjectModel(Like.name) private likeModel: Model<LikeDocument>,
    @Inject('ARTICLE_SERVICE') private articleClient: ClientProxy,
  ) {}

  async create(likeDto: LikeDto, user: IUser) {
    const articleExists = await firstValueFrom(
      this.articleClient.send({ cmd: 'validate_article' }, likeDto.articleId),
    );

    if (!articleExists) {
      throw new NotFoundException(
        `Article with ID "${likeDto.articleId}" not found.`,
      );
    }

    likeDto.userId = user.id;

    const data = await this.likeModel.create(likeDto);

    const like = await data.save();

    this.countArticleLikes(likeDto.articleId);

    return { status: 'success', data: like };
  }

  async getAll(filter: any) {
    const likes = await this.likeModel.find(filter);

    return { status: 'success', data: likes };
  }

  private async countArticleLikes(articleId: string) {
    const count = await this.likeModel.countDocuments({ articleId });

    this.articleClient.emit('like_created', { count, articleId });
  }
}
