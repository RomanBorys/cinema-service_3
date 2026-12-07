import { ApiProperty } from "@nestjs/swagger";
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsObject,
  ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";
import { SeatDto } from "./seat.dto";
export class CreateBookingDto {
  @ApiProperty({
    type: [SeatDto],
    example: [
      { row: 1, seat: 1 },
      { row: 1, seat: 2 },
    ],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsObject({ each: true })
  @ValidateNested({ each: true })
  @Type(() => SeatDto)
  @ArrayUnique((s: SeatDto) => `${s?.row}:${s?.seat}`, {
    message: "Duplicate seats in request are not allowed",
  })
  seats: SeatDto[];
}
