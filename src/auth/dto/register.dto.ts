import { CreateUserDto } from '../../users/dto/create-user.dto.js';

/** { email, username, password, role? } */
export class RegisterDto extends CreateUserDto {}
