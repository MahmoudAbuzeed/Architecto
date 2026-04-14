import { IsInt, Min } from 'class-validator';

export class SubmitCheckpointDto {
  @IsInt()
  @Min(0)
  stepIndex!: number;

  @IsInt()
  @Min(0)
  selectedIndex!: number;
}
