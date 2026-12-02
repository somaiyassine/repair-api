import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Role } from '../../common/enums/role.enum.js';

export class CreateUserDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  username: string;

  @IsString()
  @MinLength(6)
  @MaxLength(72) // limite de bcrypt
  password: string;

  /** TECH par défaut. ADMIN uniquement si l'appelant est lui-même ADMIN. */
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}
