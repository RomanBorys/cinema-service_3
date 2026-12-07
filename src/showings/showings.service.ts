import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model, Types } from "mongoose";
import { Film } from "../films/schemas/film.schema";
import { Hall, hallSeats } from "../halls/schemas/hall.schema";
import { Booking, Showing } from "./schemas/showing.schema";
import { CreateShowingDto } from "./dto/create-showing.dto";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { ShowingsQueryDto } from "./dto/showings-query.dto";
import { ShowingResponseDto } from "./dto/showing-response.dto";
import { BookingResponseDto, BookableSeatDto } from "../common/response.dto";

@Injectable()
export class ShowingsService {
  constructor(
    @InjectModel(Showing.name) private readonly showings: Model<Showing>,
    @InjectModel(Film.name) private readonly films: Model<Film>,
    @InjectModel(Hall.name) private readonly halls: Model<Hall>,
  ) {}

  async create(dto: CreateShowingDto) {
    const startsAt = new Date(dto.startsAt);
    if (
      !dto.startsAt.includes("T") ||
      !Number.isFinite(startsAt.getTime()) ||
      startsAt.getTime() <= Date.now()
    )
      throw new BadRequestException(
        "startsAt must be a future ISO 8601 date and time",
      );
    const film = await this.films.findById(dto.filmId).exec();
    if (!film)
      throw new BadRequestException("Film with the specified filmId not found");
    const hall = await this.halls.findById(dto.hallId).exec();
    if (!hall)
      throw new BadRequestException("Hall with the specified hallId not found");
    const s = await this.showings.create({
      film: film._id,
      hall: hall._id,
      startsAt,
      price: dto.price,
      seats: hallSeats(hall).map((seat) => ({ ...seat, bookingId: null })),
      bookings: [],
    });
    return new ShowingResponseDto(s, film, hall);
  }

  async findAll(query: ShowingsQueryDto) {
    const page = query.page ?? 1,
      limit = query.limit ?? 20,
      sort = query.sort ?? "asc";
    const filter: FilterQuery<Showing> = {};
    if (query.filmId) filter.film = new Types.ObjectId(query.filmId);
    if (query.date) {
      const from = new Date(query.date + "T00:00:00.000Z");
      if (
        !Number.isFinite(from.getTime()) ||
        from.toISOString().slice(0, 10) !== query.date
      )
        throw new BadRequestException(
          "date must be a valid date in YYYY-MM-DD format",
        );
      const to = new Date(from);
      to.setUTCDate(to.getUTCDate() + 1);
      filter.startsAt = { $gte: from, $lt: to };
    }
    const [rows, total] = await Promise.all([
      this.showings
        .find(filter)
        .select("-seats -bookings")
        .sort({ startsAt: sort === "asc" ? 1 : -1, _id: 1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate<{ film: Film; hall: Hall }>([
          { path: "film", select: "title" },
          { path: "hall", select: "name" },
        ])
        .exec(),
      this.showings.countDocuments(filter).exec(),
    ]);
    return {
      items: rows.map((s) => new ShowingResponseDto(s, s.film, s.hall)),
      total,
      page,
      limit,
    };
  }
  async findById(id: string) {
    const s = await this.showings
      .findById(id)
      .select("-seats -bookings")
      .populate<{ film: Film; hall: Hall }>([
        { path: "film", select: "title" },
        { path: "hall", select: "name" },
      ])
      .exec();
    if (!s) throw new NotFoundException("Showing not found");
    return new ShowingResponseDto(s, s.film, s.hall);
  }
  async getSeats(id: string): Promise<BookableSeatDto[]> {
    const s = await this.showings.findById(id).select("seats").exec();
    if (!s) throw new NotFoundException("Showing not found");
    return s.seats.map((seat) => ({
      row: seat.row,
      seat: seat.seat,
      isBooked: seat.bookingId != null,
    }));
  }
  async createBooking(id: string, dto: CreateBookingDto) {
    // Read only hall dimensions and price, never the occupancy array.
    const s = await this.showings
      .findById(id)
      .select("hall price")
      .populate<{ hall: Hall }>("hall", "rows seatsPerRow")
      .exec();
    if (!s) throw new NotFoundException("Showing not found");
    const unique = new Set<string>();
    for (const seat of dto.seats) {
      if (
        !Number.isInteger(seat.row) ||
        !Number.isInteger(seat.seat) ||
        seat.row < 1 ||
        seat.seat < 1 ||
        seat.row > s.hall.rows ||
        seat.seat > s.hall.seatsPerRow
      )
        throw new BadRequestException("Requested seat is outside hall bounds");
      const key = seat.row + ":" + seat.seat;
      if (unique.has(key))
        throw new BadRequestException("Duplicate seats in request");
      unique.add(key);
    }
    if (!unique.size) throw new BadRequestException("seats must not be empty");
    const bookingId = new Types.ObjectId();
    const booking: Booking = {
      _id: bookingId,
      seats: dto.seats.map(({ row, seat }) => ({ row, seat })),
      totalPrice: s.price * dto.seats.length,
      createdAt: new Date(),
    };
    // Every requested seat must be free in the SAME atomic update.
    const result = await this.showings
      .updateOne(
        {
          _id: s._id,
          $and: dto.seats.map(({ row, seat }) => ({
            seats: { $elemMatch: { row, seat, bookingId: null } },
          })),
        },
        {
          $set: { "seats.$[target].bookingId": bookingId },
          $push: { bookings: booking },
        },
        {
          arrayFilters: [
            {
              $or: dto.seats.map(({ row, seat }) => ({
                "target.row": row,
                "target.seat": seat,
              })),
            },
          ],
          runValidators: true,
        },
      )
      .exec();
    if (result.matchedCount === 0)
      throw new ConflictException(
        "One or more requested seats are already booked",
      );
    return new BookingResponseDto(booking, s._id);
  }
  async findBookingsForShowing(id: string) {
    const s = await this.showings.findById(id).select("bookings").exec();
    if (!s) throw new NotFoundException("Showing not found");
    return s.bookings.map((b) => new BookingResponseDto(b, s._id));
  }
  async findAllBookings() {
    const rows = await this.showings
      .find({ "bookings.0": { $exists: true } })
      .select("bookings")
      .exec();
    return rows
      .flatMap((s) => s.bookings.map((b) => new BookingResponseDto(b, s._id)))
      .sort(
        (a, b) =>
          a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
      );
  }
  async deleteBooking(id: string) {
    const bookingId = new Types.ObjectId(id);
    const result = await this.showings
      .updateOne(
        { "bookings._id": bookingId },
        {
          $set: { "seats.$[target].bookingId": null },
          $pull: { bookings: { _id: bookingId } },
        },
        { arrayFilters: [{ "target.bookingId": bookingId }] },
      )
      .exec();
    if (result.matchedCount === 0)
      throw new NotFoundException("Booking not found");
  }
}
