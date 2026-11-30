import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Vérifie le Bearer token. Nécessite la JwtStrategy ('jwt')
 * enregistrée dans l'AuthModule (Module 1).
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
