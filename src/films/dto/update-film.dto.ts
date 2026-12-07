import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, ValidateIf, IsString, Min } from "class-validator";
export class UpdateFilmDto {
  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  title?: string;
  @ApiPropertyOptional({ minimum: 1 })
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(1)
  durationMinutes?: number;
  @ApiPropertyOptional()
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  releaseYear?: number;
}
