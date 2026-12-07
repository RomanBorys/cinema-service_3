import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
@Schema({ collection: "halls", versionKey: false })
export class Hall {
  @Prop({ type: String, required: true, unique: true }) name: string;
  @Prop({ type: Number, required: true, min: 1, validate: Number.isInteger })
  rows: number;
  @Prop({ type: Number, required: true, min: 1, validate: Number.isInteger })
  seatsPerRow: number;
}
export type HallDocument = HydratedDocument<Hall>;
export const HallSchema = SchemaFactory.createForClass(Hall);
export function hallSeats(hall: Pick<Hall, "rows" | "seatsPerRow">) {
  const seats: { row: number; seat: number }[] = [];
  for (let row = 1; row <= hall.rows; row++)
    for (let seat = 1; seat <= hall.seatsPerRow; seat++)
      seats.push({ row, seat });
  return seats;
}
