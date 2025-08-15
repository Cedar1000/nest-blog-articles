import { Injectable, NestMiddleware } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Request, Response, NextFunction } from 'express';
import { Model } from 'mongoose';
import { Like, LikeDocument } from '../schemas/like.schema';

@Injectable()
export class CheckLikeExistsMiddleware implements NestMiddleware {
  constructor(@InjectModel(Like.name) private likeModel: Model<LikeDocument>) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const user = (req as any).user;
    const articleId = req.body.articleId;

    if (!user || !articleId) {
      // Pass through if user or articleId isn't available at this stage
      return next();
    }

    const existingLike = await this.likeModel.findOne({
      userId: user.id,
      articleId: articleId,
    });

    if (existingLike) {
      // If the like already exists, send a 200 OK response and end the request.
      return res.status(200).json({
        status: 'success',
        message: 'Article has already been liked by this user.',
      });
    }

    // If no like exists, proceed to the controller/service handler.
    next();
  }
}
