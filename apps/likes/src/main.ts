import { NestFactory } from '@nestjs/core';
import { LikeModule } from './likes.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(LikeModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://guest:guest@localhost:5672'],
      queue: 'likes_queue',
      queueOptions: { durable: false },
    },
  });

  await app.startAllMicroservices();

  await app.listen(3002);
}
bootstrap();
