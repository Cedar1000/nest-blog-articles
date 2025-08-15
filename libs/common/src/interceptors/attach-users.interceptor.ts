import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
  Type,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { IUser } from '../interfaces/user.interface'; // Assuming IUser is in your common library

/**
 * Defines the configuration options for the AttachAuthors interceptor.
 */
export interface AttachAuthorsOptions {
  // The name of the field on the data object that holds the user's ID.
  // e.g., 'userId', 'authorId'
  userIdField: string;

  // The name of the new field where the fetched user object will be attached.
  // e.g., 'author', 'user'
  attachToField: string;

  // Optional: The path to the array of data within the response object.
  // e.g., 'data' if the response is { status: 'success', data: [...] }
  dataPath?: string;
}

/**
 * A factory function that creates a configurable interceptor.
 * This interceptor fetches user data for a list of items and attaches it.
 * @param options - The configuration for the interceptor.
 */
export function AttachUsers(
  options: AttachAuthorsOptions,
): Type<NestInterceptor> {
  @Injectable()
  class AttachUsersInterceptor implements NestInterceptor {
    constructor(@Inject('USER_SERVICE') private userClient: ClientProxy) {}

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
      return next.handle().pipe(
        switchMap(async (response: any) => {
          // 1. Determine the array of items to process based on the dataPath.
          const items = options.dataPath
            ? response[options.dataPath]
            : response;

          if (!Array.isArray(items) || items.length === 0) {
            return response; // Return original response if there's nothing to process.
          }

          // 2. Collect all unique, non-null user IDs from the items.
          const userIds = [
            ...new Set(
              items.map((item) => item[options.userIdField]).filter(Boolean),
            ),
          ];

          if (userIds.length === 0) {
            return response; // No user IDs to fetch.
          }

          // 3. Send a SINGLE batch request to the users-service.
          const authors: IUser[] = await firstValueFrom(
            this.userClient.send({ cmd: 'get_users_by_ids' }, userIds),
          );

          // 4. Create a map of authors for efficient O(1) lookup.
          const authorMap = new Map(
            authors.map((author) => [author._id, author]),
          );

          // 5. Combine items with their corresponding authors.
          const enrichedItems = items.map((item) => {
            const itemObject = item._doc ? item._doc : item; // Handle Mongoose documents
            return {
              ...itemObject,
              [options.attachToField]:
                authorMap.get(item[options.userIdField]) || null,
            };
          });

          // 6. Reconstruct the response with the enriched data.
          if (options.dataPath) {
            response[options.dataPath] = enrichedItems;
            return response;
          } else {
            return enrichedItems;
          }
        }),
      );
    }
  }

  // Return the dynamically created interceptor class.
  return AttachUsersInterceptor;
}
