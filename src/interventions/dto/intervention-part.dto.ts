import { IsInt, IsPositive, Min } from 'class-validator';

export class InterventionPartDto {
  @IsInt()
  @IsPositive()
  partId: number;

  @IsInt()
  @Min(1)
  quantity: number;
}
