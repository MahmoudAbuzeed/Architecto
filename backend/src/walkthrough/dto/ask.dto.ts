import { IsInt, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class AskWalkthroughDto {
  @IsInt()
  @Min(0)
  stepIndex!: number;

  @IsString()
  @MinLength(2)
  @MaxLength(500)
  question!: string;
}
