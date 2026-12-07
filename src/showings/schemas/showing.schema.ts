import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Schema as MongoSchema, Types } from "mongoose";
import { Film } from "../../films/schemas/film.schema";
import { Hall } from "../../halls/schemas/hall.schema";

@Schema({ _id: false })
export class SeatRef {
  @Prop({ type: Number, required: true, min: 1, validate: Number.isInteger })
  row: number;
  @Prop({ type: Number, required: true, min: 1, validate: Number.isInteger })
  seat: number;
}
export const SeatRefSchema = SchemaFactory.createForClass(SeatRef);

@Schema({ _id: false })
export class ShowingSeat {
  @Prop({ type: Number, required: true, min: 1, validate: Number.isInteger })
  row: number;
  @Prop({ type: Number, required: true, min: 1, validate: Number.isInteger })
  seat: number;
  @Prop({ type: MongoSchema.Types.ObjectId, default: null })
  bookingId: Types.ObjectId | null;
}
export const ShowingSeatSchema = SchemaFactory.createForClass(ShowingSeat);

@Schema({ _id: false })
export class Booking {
  @Prop({ type: MongoSchema.Types.ObjectId, required: true })
  _id: Types.ObjectId;
  @Prop({
    type: [SeatRefSchema],
    required: true,
    validate: (v: SeatRef[]) => v.length > 0,
  })
  seats: SeatRef[];
  @Prop({ type: Number, required: true, min: 1, validate: Number.isInteger })
  totalPrice: number;
  @Prop({ type: Date, required: true }) createdAt: Date;
}
export const BookingSchema = SchemaFactory.createForClass(Booking);

@Schema({ collection: "showings", versionKey: false })
export class Showing {
  @Prop({ type: MongoSchema.Types.ObjectId, ref: Film.name, required: true })
  film: Types.ObjectId;
  @Prop({ type: MongoSchema.Types.ObjectId, ref: Hall.name, required: true })
  hall: Types.ObjectId;
  @Prop({ type: Date, required: true }) startsAt: Date;
  @Prop({ type: Number, required: true, min: 1, validate: Number.isInteger })
  price: number;
  @Prop({ type: [ShowingSeatSchema], required: true }) seats: ShowingSeat[];
  @Prop({ type: [BookingSchema], required: true, default: [] })
  bookings: Booking[];
}
export type ShowingDocument = HydratedDocument<Showing>;
export const ShowingSchema = SchemaFactory.createForClass(Showing);
ShowingSchema.index({ startsAt: 1, _id: 1 });
ShowingSchema.index({ film: 1, startsAt: 1, _id: 1 });
ShowingSchema.index({ hall: 1 });
ShowingSchema.index({ "bookings._id": 1 });
