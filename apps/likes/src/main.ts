import { NestFactory } from '@nestjs/core';
import { LikeModule } from './likes.module';

async function bootstrap() {
  const app = await NestFactory.create(LikeModule);

  await app.listen(3002);
}
bootstrap();
