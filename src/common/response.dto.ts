import { ApiProperty } from "@nestjs/swagger";
import { Types } from "mongoose";
import { Film } from "../films/schemas/film.schema";
import { Hall } from "../halls/schemas/hall.schema";
import { Booking } from "../showings/schemas/showing.schema";
import { SeatDto } from "../showings/dto/seat.dto";
import { OBJECT_ID_PATTERN } from "./object-id.pipe";
type Identified = { _id: Types.ObjectId };
export class FilmResponseDto {
  @ApiProperty({ pattern: OBJECT_ID_PATTERN }) id: string;
  @ApiProperty() title: string;
  @ApiProperty() durationMinutes: number;
  @ApiProperty() releaseYear: number;
  constructor(doc: Film & Identified) {
    this.id = doc._id.toString();
    this.title = doc.title;
    this.durationMinutes = doc.durationMinutes;
    this.releaseYear = doc.releaseYear;
  }
}
export class HallResponseDto {
  @ApiProperty({ pattern: OBJECT_ID_PATTERN }) id: string;
  @ApiProperty() name: string;
  @ApiProperty() rows: number;
  @ApiProperty() seatsPerRow: number;
  constructor(doc: Hall & Identified) {
    this.id = doc._id.toString();
    this.name = doc.name;
    this.rows = doc.rows;
    this.seatsPerRow = doc.seatsPerRow;
  }
}
export class HallWithSeatsDto extends HallResponseDto {
  @ApiProperty({ type: [SeatDto] }) seats: SeatDto[];
  constructor(doc: Hall & Identified, seats: SeatDto[]) {
    super(doc);
    this.seats = seats;
  }
}
export class BookableSeatDto extends SeatDto {
  @ApiProperty() isBooked: boolean;
}
export class BookingResponseDto {
  @ApiProperty({ pattern: OBJECT_ID_PATTERN }) id: string;
  @ApiProperty({ pattern: OBJECT_ID_PATTERN }) showingId: string;
  @ApiProperty({ type: [SeatDto] }) seats: SeatDto[];
  @ApiProperty() totalPrice: number;
  @ApiProperty({ format: "date-time" }) createdAt: string;
  constructor(doc: Booking, showingId: Types.ObjectId) {
    this.id = doc._id.toString();
    this.showingId = showingId.toString();
    this.seats = doc.seats.map((s) => ({ row: s.row, seat: s.seat }));
    this.totalPrice = doc.totalPrice;
    this.createdAt = doc.createdAt.toISOString();
  }
}
