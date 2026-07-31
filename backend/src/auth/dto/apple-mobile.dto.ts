import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class AppleMobileDto {
  @IsString()
  @MinLength(20)
  identityToken: string;

  // Apple only returns the user's name on the FIRST authorization, so the
  // client forwards it when it has it. Optional and length-bounded.
  @IsOptional()
  @IsString()
  @MaxLength(200)
  fullName?: string;
}
