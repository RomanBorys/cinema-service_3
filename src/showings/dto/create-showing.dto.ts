import { ApiProperty } from "@nestjs/swagger";
import { IsDateString, IsInt, IsMongoId, Min } from "class-validator";
export class CreateShowingDto {
  @ApiProperty({ pattern: "^[a-fA-F0-9]{24}$" })
  @IsMongoId({
    message: "$property must be an ObjectId (24 hexadecimal characters)",
  })
  filmId: string;
  @ApiProperty({ pattern: "^[a-fA-F0-9]{24}$" })
  @IsMongoId({
    message: "$property must be an ObjectId (24 hexadecimal characters)",
  })
  hallId: string;
  @ApiProperty({ example: "2027-01-20T19:00:00.000Z", format: "date-time" })
  @IsDateString({ strict: true, strictSeparator: true })
  startsAt: string;
  @ApiProperty({
    example: 15000,
    description: "Ticket price in kopecks",
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  price: number;
}
