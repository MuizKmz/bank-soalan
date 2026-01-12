// src/modules/kursus/dto/update-kursus.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateKursusDto } from './create-kursus.dto';

export class UpdateKursusDto extends PartialType(CreateKursusDto) {}
