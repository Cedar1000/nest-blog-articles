import { Inject, Injectable } from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';

import { Model } from 'mongoose';

import { ArticleDto } from './dtos/article.dto';

import { Article, ArticleDocument } from './schemas/article.schema';

import { ClientProxy } from '@nestjs/microservices';

import { IUser } from '@app/common';

@Injectable()
export class ArticlesService {
  constructor(
    @InjectModel(Article.name) private articleModel: Model<ArticleDocument>,
    @Inject('USER_SERVICE') private userClient: ClientProxy,
  ) {}

  async findAll() {
    const articles = await this.articleModel.find();

    return { status: 'success', results: articles.length, data: articles };
  }

  async create(articleDto: ArticleDto, user: IUser) {
    console.log({ user });
    articleDto.userId = user.id;

    const data = await this.articleModel.create(articleDto);

    const article = await data.save();

    this.countUserArticles(user.id);

    return { status: 'success', data: article };
  }

  async findOne(id: string) {
    return await this.articleModel.findById(id);
  }

  async updateArticleLikes(payload: { count: number; articleId: string }) {
    const { count, articleId } = payload;
    await this.articleModel.updateOne({ id: articleId }, { likeCount: count });
  }

  private async countUserArticles(userId: string) {
    const count = await this.articleModel.countDocuments({ userId });

    this.userClient.emit('article_created', { count, userId });

    console.log({ count });
  }
}
