import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CommentsService } from './comments.service.js';
import { CommentsController } from './comments.controller.js';
import { Comment } from './entities/comment.entity.js';
import { Post } from '../posts/entities/post.entity.js';

@Module({
    imports: [TypeOrmModule.forFeature([Comment, Post])],
    controllers: [CommentsController],
    providers: [CommentsService],
})
export class CommentsModule { }