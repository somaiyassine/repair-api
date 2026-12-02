import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { OptionalJwtAuthGuard } from '../common/guards/optional-jwt-auth.guard.js';
import type { AuthUser } from '../common/interfaces/jwt-payload.interface.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** Public. Un token ADMIN est requis seulement pour créer un ADMIN. */
  @UseGuards(OptionalJwtAuthGuard)
  @Post('register')
  register(
    @Body() dto: RegisterDto,
    @CurrentUser() currentUser: AuthUser | undefined,
  ) {
    return this.authService.register(dto, currentUser);
  }

  @HttpCode(200)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }
}
