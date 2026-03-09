import { IsNotEmpty, IsNotIn, IsString, MaxLength } from 'class-validator';

export class CreatePermitDto {
  @IsString()
  @IsNotEmpty()
  @IsNotIn(['string'], { message: 'citizenId must not be placeholder value' })
  @MaxLength(100)
  citizenId: string;

  @IsString()
  @IsNotEmpty()
  @IsNotIn(['string'], {
    message: 'businessName must not be placeholder value',
  })
  @MaxLength(255)
  businessName: string;

  @IsString()
  @IsNotEmpty()
  @IsNotIn(['string'], {
    message: 'permitType must not be placeholder value',
  })
  @MaxLength(100)
  permitType: string;
}
