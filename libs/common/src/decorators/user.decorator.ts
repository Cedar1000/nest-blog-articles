import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/**
 * A custom parameter decorator to extract the user object from the request.
 * The JwtAuthGuard must be used for this decorator to work, as it's
 * responsible for validating the token and attaching the user to the request.
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
