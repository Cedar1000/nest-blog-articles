import { NestFactory } from '@nestjs/core';
import { CommentModule } from './comments.module';

async function bootstrap() {
  const app = await NestFactory.create(CommentModule);
  await app.listen(process.env.port ?? 3000);
}
bootstrap();
