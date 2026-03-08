import { IsString, Length } from 'class-validator';

export class TwoFactorLoginDto {
  @IsString()
  userId: string;

  @IsString()
  @Length(6, 6, { message: 'Token must be exactly 6 characters' })
  token: string;
}
