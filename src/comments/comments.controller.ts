import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Query,
    ParseIntPipe,
    UseInterceptors,
    ClassSerializerInterceptor,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { CommentsService } from './comments.service.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';
import { UpdateCommentDto } from './dto/update-comment.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { GetUser } from '../common/decorators/get-user.decorator.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { User } from '../users/entities/user.entity.js';

@ApiTags('Comments')
@UseInterceptors(ClassSerializerInterceptor)
@Controller()
export class CommentsController {
    constructor(private readonly commentsService: CommentsService) { }

    @Post('posts/:id/comments')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Добавить комментарий' })
    create(
        @Param('id', ParseIntPipe) postId: number,
        @Body() dto: CreateCommentDto,
        @GetUser('id') userId: number,
    ) {
        return this.commentsService.create(postId, dto, userId);
    }

    @Get('posts/:id/comments')
    @ApiOperation({ summary: 'Список комментариев (пагинация)' })
    findByPost(
        @Param('id', ParseIntPipe) postId: number,
        @Query() pagination: PaginationDto,
    ) {
        return this.commentsService.findByPost(postId, pagination);
    }

    @Patch('comments/:id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Редактировать свой комментарий' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdateCommentDto,
        @GetUser('id') userId: number,
    ) {
        return this.commentsService.update(id, dto, userId);
    }

    @Delete('comments/:id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Удалить комментарий' })
    remove(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
        return this.commentsService.remove(id, user);
    }
}