import { Test, TestingModule } from '@nestjs/testing';
import { LikesController } from './likes.controller';
import { LikesService } from './likes.service';

describe('LikesController', () => {
  let likesController: LikesController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [LikesController],
      providers: [LikesService],
    }).compile();

    likesController = app.get<LikesController>(LikesController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(likesController.getHello()).toBe('Hello World!');
    });
  });
});
