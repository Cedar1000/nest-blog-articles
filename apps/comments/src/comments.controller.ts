import {
  Controller,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CommentsService } from './comments.service';
import { JwtAuthGuard, IUser, CurrentUser } from '@app/common';

import { CommentDto } from './dtos/comment.dto';

@Controller('comments')
@UseGuards(JwtAuthGuard) // Protect all routes
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post(':articleId')
  createComment(@Body() commentDto: CommentDto, @CurrentUser() user: IUser) {
    return this.commentsService.create(commentDto, user.id);
  }

  @Delete(':commentId')
  deleteComment(
    @Param('commentId') commentId: string,
    @CurrentUser() user: IUser,
  ) {
    return this.commentsService.delete(commentId, user.id);
  }
}
