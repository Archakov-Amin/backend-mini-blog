import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './entities/comment.entity.js';
import { Post } from '../posts/entities/post.entity.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { Role } from '../common/enums/role.enum.js';
import { User } from '../users/entities/user.entity.js';

@Injectable()
export class CommentsService {
    constructor(
        @InjectRepository(Comment)
        private commentsRepository: Repository<Comment>,
        @InjectRepository(Post)
        private postsRepository: Repository<Post>,
    ) { }

    async create(postId: number, dto: CreateCommentDto, authorId: number) {
        const post = await this.postsRepository.findOne({ where: { id: postId } });
        if (!post) {
            throw new NotFoundException('Пост не найден');
        }

        const comment = this.commentsRepository.create({
            text: dto.text,
            postId,
            authorId,
        });
        const saved = await this.commentsRepository.save(comment);
        return this.commentsRepository.findOne({
            where: { id: saved.id },
            relations: { author: true },
        });
    }

    async findByPost(postId: number, pagination: PaginationDto) {
        const post = await this.postsRepository.findOne({ where: { id: postId } });
        if (!post) {
            throw new NotFoundException('Пост не найден');
        }

        const page = pagination.page || 1;
        const limit = pagination.limit || 10;
        const skip = (page - 1) * limit;

        const [items, total] = await this.commentsRepository.findAndCount({
            where: { postId },
            skip,
            take: limit,
            order: { createdAt: 'DESC' },
            relations: { author: true },
        });

        return {
            items,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    async update(id: number, dto: UpdateCommentDto, userId: number) {
        const comment = await this.commentsRepository.findOne({ where: { id } });
        if (!comment) {
            throw new NotFoundException('Комментарий не найден');
        }
        if (comment.authorId !== userId) {
            throw new ForbiddenException('Вы можете редактировать только свои комментарии');
        }

        Object.assign(comment, dto);
        return this.commentsRepository.save(comment);
    }

    async remove(id: number, user: User) {
        const comment = await this.commentsRepository.findOne({ where: { id } });
        if (!comment) {
            throw new NotFoundException('Комментарий не найден');
        }
        if (comment.authorId !== user.id && user.role !== Role.ADMIN) {
            throw new ForbiddenException('Доступ запрещен');
        }

        await this.commentsRepository.remove(comment);
        return { message: 'Комментарий успешно удален' };
    }
}