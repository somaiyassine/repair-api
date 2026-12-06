import { PartialType } from '@nestjs/mapped-types';
import { CreatePartDto } from './create-part.dto.js';

/** { name?, stock?, price? } : l'admin modifie le stock manuellement ou le prix. */
export class UpdatePartDto extends PartialType(CreatePartDto) {}
