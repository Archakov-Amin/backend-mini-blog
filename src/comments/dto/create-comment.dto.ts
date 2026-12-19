import { IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
    @ApiProperty({ example: 'Отличный пост!' })
    @IsString({ message: 'Текст комментария должен быть строкой' })
    @MinLength(1, { message: 'Комментарий не может быть пустым' })
    text: string;
}