import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { CreatePartDto } from './dto/create-part.dto.js';
import { UpdatePartDto } from './dto/update-part.dto.js';
import { SparePart } from './entities/spare-part.entity.js';

@Injectable()
export class PartsService {
  constructor(
    @InjectRepository(SparePart)
    private readonly repo: Repository<SparePart>,
  ) {}

  async create(dto: CreatePartDto): Promise<SparePart> {
    await this.ensureNameIsFree(dto.name);
    return this.repo.save(this.repo.create(dto));
  }

  findAll(): Promise<SparePart[]> {
    return this.repo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number): Promise<SparePart> {
    const part = await this.repo.findOneBy({ id });
    if (!part) throw new NotFoundException(`Pièce ${id} introuvable`);
    return part;
  }

  async update(id: number, dto: UpdatePartDto): Promise<SparePart> {
    const part = await this.findOne(id);
    if (dto.name !== undefined) await this.ensureNameIsFree(dto.name, id);
    Object.assign(part, dto);
    return this.repo.save(part);
  }

  async remove(id: number): Promise<void> {
    const part = await this.findOne(id);
    await this.repo.remove(part);
  }

  /** Évite deux références avec le même nom (ex. deux "Écran OLED"). */
  private async ensureNameIsFree(name: string, exceptId?: number) {
    const exists = await this.repo.existsBy(
      exceptId ? { name, id: Not(exceptId) } : { name },
    );
    if (exists) throw new ConflictException(`La pièce "${name}" existe déjà`);
  }
}
