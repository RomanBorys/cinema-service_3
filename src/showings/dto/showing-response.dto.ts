import { ApiProperty } from "@nestjs/swagger";
import { Types } from "mongoose";
import { OBJECT_ID_PATTERN } from "../../common/object-id.pipe";
export class ShowingResponseDto {
  @ApiProperty({ pattern: OBJECT_ID_PATTERN }) id: string;
  @ApiProperty() filmTitle: string;
  @ApiProperty() hallName: string;
  @ApiProperty({ format: "date-time" }) startsAt: string;
  @ApiProperty() price: number;
  constructor(
    doc: { _id: Types.ObjectId; startsAt: Date; price: number },
    film: { title: string },
    hall: { name: string },
  ) {
    this.id = doc._id.toString();
    this.filmTitle = film.title;
    this.hallName = hall.name;
    this.startsAt = doc.startsAt.toISOString();
    this.price = doc.price;
  }
}
export class PaginatedShowingsDto {
  @ApiProperty({ type: [ShowingResponseDto] }) items: ShowingResponseDto[];
  @ApiProperty() total: number;
  @ApiProperty() page: number;
  @ApiProperty() limit: number;
}
