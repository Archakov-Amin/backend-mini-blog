import {
    Injectable,
    ConflictException,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity.js';
import { RegisterDto } from './dto/register.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { Role } from '../common/enums/role.enum.js';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User)
        private usersRepository: Repository<User>,
        private jwtService: JwtService,
    ) { }

    async register(dto: RegisterDto) {
        const existing = await this.usersRepository.findOne({
            where: { email: dto.email },
        });
        if (existing) {
            throw new ConflictException('Пользователь с таким email уже существует');
        }

        const usersCount = await this.usersRepository.count();
        const role = usersCount === 0 ? Role.ADMIN : Role.USER;
        const hashedPassword = await bcrypt.hash(dto.password, 10);

        const user = this.usersRepository.create({
            email: dto.email,
            password: hashedPassword,
            name: dto.name,
            role,
        });

        await this.usersRepository.save(user);

        return this.signToken(user.id, user.email, user.role);
    }

    async login(dto: LoginDto) {
        const user = await this.usersRepository.findOne({
            where: { email: dto.email },
        });
        if (!user) {
            throw new UnauthorizedException('Неверный email или пароль');
        }

        const isPasswordValid = await bcrypt.compare(dto.password, user.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Неверный email или пароль');
        }

        return this.signToken(user.id, user.email, user.role);
    }

    private signToken(userId: number, email: string, role: string) {
        const payload = { sub: userId, email, role };
        return {
            access_token: this.jwtService.sign(payload),
        };
    }
}