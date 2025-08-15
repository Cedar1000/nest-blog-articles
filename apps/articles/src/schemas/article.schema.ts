import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ArticleDocument = Article & Document;

@Schema()
export class Article {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  body: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true, default: 0 })
  commentCount: number;

  @Prop({ required: true, default: 0 })
  likeCount: number;
  _doc: any;
}

export const ArticleSchema = SchemaFactory.createForClass(Article);
