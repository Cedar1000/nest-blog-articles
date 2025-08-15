import { Module } from '@nestjs/common';

import { JwtModule } from '@nestjs/jwt';
import { ArticlesController } from './articles.controller';
import { ArticlesService } from './articles.service';

import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from '@app/common';

import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { Article, ArticleSchema } from './schemas/article.schema';

import { ClientsModule, Transport } from '@nestjs/microservices';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        uri: config.get<string>('ARTICLES_DB'),
      }),
    }),

    MongooseModule.forFeature([{ name: Article.name, schema: ArticleSchema }]),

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

  controllers: [ArticlesController],

  providers: [ArticlesService, { provide: APP_GUARD, useClass: JwtAuthGuard }],
})
export class ArticlesModule {}
