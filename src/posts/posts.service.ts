import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from './entities/post.entity.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { Role } from '../common/enums/role.enum.js';
import { User } from '../users/entities/user.entity.js';

@Injectable()
export class PostsService {
    constructor(
        @InjectRepository(Post)
        private postsRepository: Repository<Post>,
    ) { }

    async create(dto: CreatePostDto, authorId: number, coverFilename?: string) {
        const post = this.postsRepository.create({
            title: dto.title,
            content: dto.content,
            cover: coverFilename ? `/uploads/${coverFilename}` : null,
            authorId,
        });
        const saved = await this.postsRepository.save(post);
        return this.findOne(saved.id);
    }

    async findAll(pagination: PaginationDto) {
        const page = pagination.page || 1;
        const limit = pagination.limit || 10;
        const skip = (page - 1) * limit;

        const [items, total] = await this.postsRepository.findAndCount({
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

    async findOne(id: number) {
        const post = await this.postsRepository.findOne({
            where: { id },
            relations: {
                author: true,
                comments: {
                    author: true,
                },
            },
        });
        if (!post) {
            throw new NotFoundException('Пост не найден');
        }
        return post;
    }

    async update(id: number, dto: UpdatePostDto, userId: number) {
        const post = await this.postsRepository.findOne({ where: { id } });
        if (!post) {
            throw new NotFoundException('Пост не найден');
        }
        if (post.authorId !== userId) {
            throw new ForbiddenException('Вы можете редактировать только свои посты');
        }

        Object.assign(post, dto);
        return this.postsRepository.save(post);
    }

    async updateCover(id: number, coverFilename: string, userId: number) {
        const post = await this.postsRepository.findOne({ where: { id } });
        if (!post) {
            throw new NotFoundException('Пост не найден');
        }
        if (post.authorId !== userId) {
            throw new ForbiddenException('Вы можете обновлять обложку только у своих постов');
        }

        post.cover = `/uploads/${coverFilename}`;
        return this.postsRepository.save(post);
    }

    async remove(id: number, user: User) {
        const post = await this.postsRepository.findOne({ where: { id } });
        if (!post) {
            throw new NotFoundException('Пост не найден');
        }
        if (post.authorId !== user.id && user.role !== Role.ADMIN) {
            throw new ForbiddenException('Доступ запрещен');
        }

        await this.postsRepository.remove(post);
        return { message: 'Пост успешно удален' };
    }
}