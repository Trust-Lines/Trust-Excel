import { IsString, IsNotEmpty, IsOptional, IsNumber, MaxLength, Min, Max } from 'class-validator';

export class UpsertProjectMarginDto {
  @IsString()
  @IsNotEmpty()
  projectId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  typeKey: string;

  // null / omitted clears the value
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(-9999999)
  @Max(9999999)
  value?: number | null;
}
