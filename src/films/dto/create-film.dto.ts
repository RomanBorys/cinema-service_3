import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsPositive, IsString, Min } from "class-validator";
export class CreateFilmDto {
  @ApiProperty({ example: "Interstellar" })
  @IsString()
  @IsNotEmpty()
  title: string;
  @ApiProperty({ example: 169, minimum: 1 })
  @IsInt()
  @IsPositive()
  @Min(1)
  durationMinutes: number;
  @ApiProperty({ example: 2014 }) @IsInt() releaseYear: number;
}
