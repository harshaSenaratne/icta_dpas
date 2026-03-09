import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreatePermitDto } from './dto/create-permit.dto';
import { UpdatePermitStatusDto } from './dto/update-permit-status.dto';
import { PermitApplication } from './entities/permit-application.entity';
import { PermitStatus } from './enums/permit-status.enum';
import { PermitsService } from './permits.service';

@Controller('permits')
export class PermitsController {
  constructor(private readonly permitsService: PermitsService) {}

  @Post()
  create(@Body() createPermitDto: CreatePermitDto): Promise<PermitApplication> {
    return this.permitsService.create(createPermitDto);
  }

  @Get()
  findAll(
    @Query('status', new ParseEnumPipe(PermitStatus, { optional: true }))
    status?: PermitStatus,
  ): Promise<PermitApplication[]> {
    return this.permitsService.findAll(status);
  }

  @Get(':id')
  findOne(
    @Param('id', new ParseUUIDPipe()) id: string,
  ): Promise<PermitApplication> {
    return this.permitsService.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updatePermitStatusDto: UpdatePermitStatusDto,
  ): Promise<PermitApplication> {
    return this.permitsService.updateStatus(id, updatePermitStatusDto.status);
  }
}
