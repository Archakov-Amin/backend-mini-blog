import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostDto {
    @ApiProperty({ example: 'Мой первый пост' })
    @IsString({ message: 'Заголовок должен быть строкой' })
    @MinLength(3, { message: 'Заголовок должен содержать минимум 3 символа' })
    title: string;

    @ApiProperty({ example: 'Текст поста...' })
    @IsString({ message: 'Содержимое поста должно быть строкой' })
    @MinLength(10, { message: 'Текст поста должен содержать минимум 10 символов' })
    content: string;
}