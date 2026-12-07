import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Film, FilmSchema } from "../films/schemas/film.schema";
import { Hall, HallSchema } from "../halls/schemas/hall.schema";
import { Showing, ShowingSchema } from "../showings/schemas/showing.schema";
import { ShowingsService } from "./showings.service";
import { ShowingsController } from "./showings.controller";
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Film.name, schema: FilmSchema },
      { name: Hall.name, schema: HallSchema },
      { name: Showing.name, schema: ShowingSchema },
    ]),
  ],
  controllers: [ShowingsController],
  providers: [ShowingsService],
})
export class ShowingsModule {}
