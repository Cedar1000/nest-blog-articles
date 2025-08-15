import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Like, LikeDocument } from '../schemas/like.schema';

@Injectable()
export class CheckDuplicateLikeGuard implements CanActivate {
  constructor(@InjectModel(Like.name) private likeModel: Model<LikeDocument>) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const articleId = request.body.articleId;

    if (!user || !articleId) return true;

    const existingLike = await this.likeModel.findOne({
      userId: user.id,
      articleId: articleId,
    });

    if (existingLike) {
      // If the like exists, throw an exception to stop the request.
      throw new ConflictException('Article has already been liked by you!.');
    }

    // If no like exists, allow the request to proceed.
    return true;
  }
}
