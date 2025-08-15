import { NestFactory } from '@nestjs/core';
import { ArticlesModule } from './articles.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(ArticlesModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.RMQ,
    options: {
      urls: ['amqp://guest:guest@localhost:5672'],
      queue: 'articles_queue', // The queue this service will listen to
      queueOptions: { durable: false },
    },
  });

  await app.startAllMicroservices();

  await app.listen(3000);
}
bootstrap();
