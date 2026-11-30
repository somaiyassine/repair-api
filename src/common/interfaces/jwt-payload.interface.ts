import { Role } from '../enums/role.enum.js';

/** Contenu signé dans le JWT (POST /auth/login). */
export interface JwtPayload {
  sub: number;
  role: Role;
}

/** Objet attaché à request.user par la JwtStrategy (retour de validate()). */
export interface AuthUser {
  id: number;
  role: Role;
}
