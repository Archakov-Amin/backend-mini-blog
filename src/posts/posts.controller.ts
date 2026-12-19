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
    UploadedFile,
    BadRequestException,
    ClassSerializerInterceptor,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
    ApiConsumes,
    ApiBody,
} from '@nestjs/swagger';
import { PostsService } from './posts.service.js';
import { CreatePostDto } from './dto/create-post.dto.js';
import { UpdatePostDto } from './dto/update-post.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { GetUser } from '../common/decorators/get-user.decorator.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { User } from '../users/entities/user.entity.js';

const storage = diskStorage({
    destination: './uploads',
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
    },
});

const imageFileFilter = (req: any, file: any, cb: any) => {
    if (!file.originalname.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
        return cb(new BadRequestException('Разрешены только файлы изображений'), false);
    }
    cb(null, true);
};

@ApiTags('Posts')
@UseInterceptors(ClassSerializerInterceptor)
@Controller('posts')
export class PostsController {
    constructor(private readonly postsService: PostsService) { }

    @Post()
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Создать пост (с обложкой)' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            required: ['title', 'content'],
            properties: {
                title: { type: 'string' },
                content: { type: 'string' },
                cover: { type: 'string', format: 'binary' },
            },
        },
    })
    @UseInterceptors(
        FileInterceptor('cover', { storage, fileFilter: imageFileFilter }),
    )
    create(
        @Body() dto: CreatePostDto,
        @GetUser('id') userId: number,
        @UploadedFile() file?: Express.Multer.File,
    ) {
        return this.postsService.create(dto, userId, file?.filename);
    }

    @Get()
    @ApiOperation({ summary: 'Список постов (пагинация)' })
    findAll(@Query() pagination: PaginationDto) {
        return this.postsService.findAll(pagination);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Получить пост' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.postsService.findOne(id);
    }

    @Patch(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Обновить свой пост' })
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() dto: UpdatePostDto,
        @GetUser('id') userId: number,
    ) {
        return this.postsService.update(id, dto, userId);
    }

    @Patch(':id/cover')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Обновить обложку поста' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            required: ['cover'],
            properties: {
                cover: { type: 'string', format: 'binary' },
            },
        },
    })
    @UseInterceptors(
        FileInterceptor('cover', { storage, fileFilter: imageFileFilter }),
    )
    updateCover(
        @Param('id', ParseIntPipe) id: number,
        @GetUser('id') userId: number,
        @UploadedFile() file: Express.Multer.File,
    ) {
        if (!file) {
            throw new BadRequestException('Файл обложки обязателен');
        }
        return this.postsService.updateCover(id, file.filename, userId);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Удалить пост' })
    remove(@Param('id', ParseIntPipe) id: number, @GetUser() user: User) {
        return this.postsService.remove(id, user);
    }
}