import { Injectable, Inject, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClientProxy } from '@nestjs/microservices';
import { Comment, CommentDocument } from './schemas/comment.schema';

import { CommentDto } from './dtos/comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
    @Inject('ARTICLE_SERVICE') private articleClient: ClientProxy,
  ) {}

  async create(commentDto: CommentDto, userId: string) {
    const { articleId } = commentDto;

    commentDto.userId = userId;

    const comment = await new this.commentModel(commentDto).save();

    // Emit an event to notify the articles service to update its count
    this.articleClient.emit('article_comment_count_updated', { articleId });

    return { status: 'success', data: comment };
  }

  async delete(commentId: string, userId: string) {
    const comment = await this.commentModel.findById(commentId);

    // Ensure only the user who created the comment can delete it
    if (comment?.userId !== userId) {
      throw new UnauthorizedException(
        'You are not authorized to delete this comment.',
      );
    }

    await comment.deleteOne();

    // Emit an event to notify the articles service to update its count
    this.articleClient.emit('article_comment_count_updated', {
      articleId: comment.articleId,
    });

    return { status: 'success', message: 'Comment deleted' };
  }
}
