import { IsEmail, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
    @ApiProperty({ example: 'user@example.com' })
    @IsEmail({}, { message: 'Некорректный формат email' })
    email: string;

    @ApiProperty({ example: 'password123' })
    @IsString({ message: 'Пароль должен быть строкой' })
    password: string;
}