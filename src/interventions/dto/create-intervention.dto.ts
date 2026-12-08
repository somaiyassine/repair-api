import { Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';
import { InterventionPartDto } from './intervention-part.dto.js';

export class CreateInterventionDto {
  @IsInt()
  @IsPositive()
  deviceId: number;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsArray()
  // Une même pièce ne doit apparaître qu'une fois (utiliser quantity),
  // sinon la table de jointure reçoit un doublon -> erreur 500.
  @ArrayUnique((part: InterventionPartDto) => part.partId, {
    message: 'Chaque partId doit être unique dans parts (utilisez quantity)',
  })
  @ValidateNested({ each: true })
  @Type(() => InterventionPartDto)
  parts: InterventionPartDto[];
}
