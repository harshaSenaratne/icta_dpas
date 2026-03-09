import { IsEnum } from 'class-validator';
import { PermitStatus } from '../enums/permit-status.enum';

export class UpdatePermitStatusDto {
  @IsEnum(PermitStatus)
  status: PermitStatus;
}
