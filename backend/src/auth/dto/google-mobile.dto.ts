import { IsString, MinLength } from 'class-validator';

export class GoogleMobileDto {
  @IsString()
  @MinLength(20)
  idToken: string;
}
