import {
  Module,
  NestModule,
  RequestMethod,
  MiddlewareConsumer,
} from '@nestjs/common';

import { LikesController } from './likes.controller';
import { LikesService } from './likes.service';

import { JwtModule } from '@nestjs/jwt';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from '@app/common';

import { Like, LikeSchema } from './schemas/like.schema';

import { ClientsModule, Transport } from '@nestjs/microservices';

import { CheckLikeExistsMiddleware } from './middlewares/check-likes-middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        uri: config.get<string>('LIKES_DB'),
      }),
    }),

    MongooseModule.forFeature([{ name: Like.name, schema: LikeSchema }]),

    JwtModule.registerAsync({
      imports: [ConfigModule],
      // Use a factory to inject the ConfigService and get the JWT_SECRET
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '1h' },
      }),
      inject: [ConfigService],
    }),

    ClientsModule.register([
      {
        name: 'ARTICLE_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://guest:guest@localhost:5672'],
          queue: 'articles_queue',
          queueOptions: { durable: false },
        },
      },
      {
        name: 'USER_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://guest:guest@localhost:5672'],
          queue: 'users_queue',
          queueOptions: { durable: false },
        },
      },
    ]),
  ],

  controllers: [LikesController],

  providers: [LikesService, { provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class LikeModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CheckLikeExistsMiddleware)
      .forRoutes({ path: 'likes', method: RequestMethod.POST });
  }
}
