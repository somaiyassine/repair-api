import { Type } from 'class-transformer';
import { IsArray, IsInt, IsNotEmpty, IsPositive, IsString, ValidateNested } from 'class-validator';
import { InterventionPartDto } from './intervention-part.dto.js';

export class CreateInterventionDto {
  @IsInt()
  @IsPositive()
  deviceId: number;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InterventionPartDto)
  parts: InterventionPartDto[];
}
