import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { getModelToken } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { AppModule } from "./app.module";
import { Film } from "./films/schemas/film.schema";
import { Hall, hallSeats } from "./halls/schemas/hall.schema";
import { Showing } from "./showings/schemas/showing.schema";

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  try {
    const films = app.get<Model<Film>>(getModelToken(Film.name));
    const halls = app.get<Model<Hall>>(getModelToken(Hall.name));
    const showings = app.get<Model<Showing>>(getModelToken(Showing.name));
    await Promise.all([films.init(), halls.init(), showings.init()]);
    const f1 = await films
      .findOneAndUpdate(
        { title: "Interstellar" },
        {
          $setOnInsert: {
            title: "Interstellar",
            durationMinutes: 169,
            releaseYear: 2014,
          },
        },
        { upsert: true, new: true, runValidators: true },
      )
      .exec();
    const f2 = await films
      .findOneAndUpdate(
        { title: "The Matrix" },
        {
          $setOnInsert: {
            title: "The Matrix",
            durationMinutes: 136,
            releaseYear: 1999,
          },
        },
        { upsert: true, new: true, runValidators: true },
      )
      .exec();
    const h1 = await halls
      .findOneAndUpdate(
        { name: "Hall Seed 1" },
        { $setOnInsert: { name: "Hall Seed 1", rows: 5, seatsPerRow: 10 } },
        { upsert: true, new: true, runValidators: true },
      )
      .exec();
    const h2 = await halls
      .findOneAndUpdate(
        { name: "Hall Seed 2" },
        { $setOnInsert: { name: "Hall Seed 2", rows: 6, seatsPerRow: 8 } },
        { upsert: true, new: true, runValidators: true },
      )
      .exec();
    const specs = [
      { film: f1, hall: h1, date: "2027-01-20", price: 15000 },
      { film: f2, hall: h2, date: "2027-01-21", price: 12000 },
      { film: f1, hall: h2, date: "2027-01-22", price: 15000 },
      { film: f2, hall: h1, date: "2027-01-23", price: 12000 },
    ];
    for (const [index, spec] of specs.entries()) {
      const startsAt = new Date(spec.date + "T19:00:00.000Z");
      const bookingId = new Types.ObjectId();
      const booked = [
        { row: 1, seat: 1 },
        { row: 1, seat: 2 },
      ];
      const bookings =
        index === 0
          ? [
              {
                _id: bookingId,
                seats: booked,
                totalPrice: spec.price * 2,
                createdAt: new Date(),
              },
            ]
          : [];
      const seats = hallSeats(spec.hall).map((s) => ({
        ...s,
        bookingId: index === 0 && s.row === 1 && s.seat <= 2 ? bookingId : null,
      }));
      // Stable calendar dates + setOnInsert: repeat runs never reset real bookings.
      await showings
        .updateOne(
          { film: spec.film._id, hall: spec.hall._id, startsAt },
          {
            $setOnInsert: {
              film: spec.film._id,
              hall: spec.hall._id,
              startsAt,
              price: spec.price,
              seats,
              bookings,
            },
          },
          { upsert: true, runValidators: true },
        )
        .exec();
    }
    console.log(
      "Seed completed: 2 films, 2 halls, 4 different dates, 1 initial booking.",
    );
  } finally {
    await app.close();
  }
}
seed().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
