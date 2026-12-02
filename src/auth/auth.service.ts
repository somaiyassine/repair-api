import {
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum.js';
import type {
  AuthUser,
  JwtPayload,
} from '../common/interfaces/jwt-payload.interface.js';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /** Par défaut TECH. Seul un ADMIN connecté peut créer un autre ADMIN. */
  register(dto: RegisterDto, currentUser?: AuthUser) {
    if (dto.role === Role.ADMIN && currentUser?.role !== Role.ADMIN) {
      throw new ForbiddenException(
        'Seul un administrateur peut créer un compte ADMIN',
      );
    }
    return this.usersService.create(dto);
  }

  async login(dto: LoginDto): Promise<{ access_token: string }> {
    const user = await this.usersService.findByEmailWithPassword(dto.email);
    // Même message dans les deux cas pour ne pas révéler si l'email existe.
    if (!user || !(await bcrypt.compare(dto.password, user.password))) {
      throw new UnauthorizedException('Email ou mot de passe incorrect');
    }

    const payload: JwtPayload = { sub: user.id, role: user.role };
    return { access_token: await this.jwtService.signAsync(payload) };
  }
}
