import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
    @ApiProperty({ example: 'user@example.com' })
    @IsEmail({}, { message: 'Некорректный формат email' })
    email: string;

    @ApiProperty({ example: 'password123', minLength: 6 })
    @IsString({ message: 'Пароль должен быть строкой' })
    @MinLength(6, { message: 'Пароль должен содержать минимум 6 символов' })
    password: string;

    @ApiPropertyOptional({ example: 'Иван Иванов' })
    @IsOptional()
    @IsString({ message: 'Имя должно быть строкой' })
    name?: string;
}