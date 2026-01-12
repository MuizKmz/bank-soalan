// src/modules/noss/dto/update-noss.dto.ts
import { PartialType } from '@nestjs/swagger';
import { CreateNossDto } from './create-noss.dto';

export class UpdateNossDto extends PartialType(CreateNossDto) {}
