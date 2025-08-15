import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { IUser } from '@app/common';
import { Article } from '../../schemas/article.schema';

@Injectable()
export class AttachAuthorInterceptor implements NestInterceptor {
  constructor(@Inject('USER_SERVICE') private userClient: ClientProxy) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      switchMap(async (data: any) => {
        const articles: Article[] = data.data;
        if (!articles || !articles.length) return [];

        // 1. Collect all unique user IDs from the articles.
        const set = [...new Set(articles.map((article) => article.userId))];

        const userIds = set.filter((el) => el !== undefined);

        // 2. Send a SINGLE request to the users-service to fetch all authors at once.
        const authors: IUser[] = await firstValueFrom(
          this.userClient.send({ cmd: 'get_users_by_ids' }, userIds),
        );

        // 3. Create a map of authors for efficient lookup.
        const authorMap = new Map(
          authors.map((author) => [author._id, author]),
        );

        // 4. Combine articles with their corresponding authors.
        const articlesWithAuthors = articles.map((article) => ({
          ...article._doc,
          author: authorMap.get(article.userId) || null,
        }));

        data.data = articlesWithAuthors;

        return data;
      }),
    );
  }
}
