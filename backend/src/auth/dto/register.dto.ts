import {
  IsEmail,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Matches,
} from 'class-validator';
import { AccountType, LearningTrack } from '@prisma/client';

export class RegisterDto {
  @IsString()
  @MinLength(2)
  name: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters' })
  @Matches(/(?=.*[a-z])/, {
    message: 'Password must contain at least one lowercase letter',
  })
  @Matches(/(?=.*[A-Z])/, {
    message: 'Password must contain at least one uppercase letter',
  })
  @Matches(/(?=.*\d)/, { message: 'Password must contain at least one number' })
  @Matches(/(?=.*[!@#$%^&*])/, {
    message: 'Password must contain at least one special character (!@#$%^&*)',
  })
  password: string;

  @IsOptional()
  @IsIn(['male', 'female'])
  gender?: string;

  @IsOptional()
  @IsEnum(AccountType)
  accountType?: AccountType;

  @IsOptional()
  @IsEnum(LearningTrack)
  primaryTrack?: LearningTrack;

  @IsOptional()
  @IsString()
  companyName?: string;

  @IsOptional()
  @IsString()
  referralCode?: string;

  // Cloudflare Turnstile token from the signup widget. Verified server-side when
  // the `signup_captcha` flag is on; ignored otherwise (dev / flag off).
  @IsOptional()
  @IsString()
  turnstileToken?: string;

  // Base64 proof-of-work solution from the signup challenge. Verified when the
  // `signup_pow` flag is on and SIGNUP_POW_HMAC_SECRET is set; ignored otherwise.
  @IsOptional()
  @IsString()
  powSolution?: string;

  // Marketing attribution: utm_* params + referrer captured on the visitor's
  // first page load and replayed at signup. Untrusted display-only strings.
  @IsOptional()
  @IsString()
  @MaxLength(200)
  signupSource?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  signupMedium?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  signupCampaign?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  signupReferrer?: string;
}
