// src/modules/topik/dto/update-topik.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateTopikDto } from './create-topik.dto';

export class UpdateTopikDto extends PartialType(CreateTopikDto) {}
