import {
  Injectable,
  CanActivate,
  ExecutionContext,
  NotFoundException,
  Type,
  mixin,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { ModuleRef } from '@nestjs/core';

/**
 * Defines the configuration options for the ValidateEntityExists guard.
 */
export interface ValidateEntityExistsOptions {
  // The injection token for the microservice client (e.g., 'ARTICLE_SERVICE').
  clientName: string;

  // The command to send to the microservice (e.g., { cmd: 'validate_article' }).
  validationCmd: object;

  // The path to the ID on the request object (e.g., 'params.articleId').
  idField: string;

  // The name of the entity for the error message (e.g., 'Article').
  entityName: string;
}

/**
 * A factory function that creates a configurable guard to validate if an entity exists.
 * @param options - The configuration for the guard.
 */
export function ValidateEntityExists(
  options: ValidateEntityExistsOptions,
): Type<CanActivate> {
  @Injectable()
  class ValidateEntityExistsGuard implements CanActivate {
    private client: ClientProxy;

    // We use ModuleRef to dynamically get the correct ClientProxy instance
    // based on the provided clientName.
    constructor(private moduleRef: ModuleRef) {}

    onModuleInit() {
      this.client = this.moduleRef.get(options.clientName, { strict: false });
    }

    async canActivate(context: ExecutionContext): Promise<boolean> {
      const req = context.switchToHttp().getRequest();

      const entityId = options.idField;

      if (!req.body[options.idField]) {
        // If the ID is not found on the request, let the request proceed.
        // DTO validation or other guards should handle this.
        return true;
      }

      const exists = await firstValueFrom(
        this.client.send(options.validationCmd, req.body[options.idField]),
      );

      if (!exists) {
        throw new NotFoundException(
          `${options.entityName} with ID "${req.body[options.idField]}" not found.`,
        );
      }

      return true;
    }
  }

  // mixin() is a NestJS utility that allows us to return a dynamic class.
  return mixin(ValidateEntityExistsGuard);
}
