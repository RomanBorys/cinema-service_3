import { ApiProperty } from "@nestjs/swagger";
import { IsInt, Min } from "class-validator";
export class SeatDto {
  @ApiProperty({ example: 1, minimum: 1 }) @IsInt() @Min(1) row: number;
  @ApiProperty({ example: 1, minimum: 1 }) @IsInt() @Min(1) seat: number;
}
