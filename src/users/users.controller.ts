import { Controller, Get, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import type { AuthUser } from '../common/interfaces/jwt-payload.interface.js';
import { UsersService } from './users.service.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /** Infos de l'utilisateur connecté (ADMIN uniquement, selon l'énoncé). */
  @Get('profile')
  getProfile(@CurrentUser() user: AuthUser) {
    return this.usersService.findById(user.id);
  }

  /** Bonus : le manager consulte les comptes. */
  @Get()
  findAll() {
    return this.usersService.findAll();
  }
}
