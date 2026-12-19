import {
    Controller,
    Get,
    UseGuards,
    Query,
    UseInterceptors,
    ClassSerializerInterceptor,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import { GetUser } from '../common/decorators/get-user.decorator.js';
import { PaginationDto } from '../common/dto/pagination.dto.js';
import { User } from './entities/user.entity.js';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@UseInterceptors(ClassSerializerInterceptor)
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) { }

    @Get('me')
    @ApiOperation({ summary: 'Профиль текущего пользователя' })
    getMe(@GetUser() user: User) {
        return user;
    }

    @Get()
    @Roles(Role.ADMIN)
    @ApiOperation({ summary: 'Список пользователей (только Admin)' })
    findAll(@Query() pagination: PaginationDto) {
        return this.usersService.findAll(pagination);
    }
}