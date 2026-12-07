import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Film, FilmSchema } from "../films/schemas/film.schema";
import { Hall, HallSchema } from "../halls/schemas/hall.schema";
import { Showing, ShowingSchema } from "../showings/schemas/showing.schema";
import { FilmsService } from "./films.service";
import { FilmsController } from "./films.controller";
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Film.name, schema: FilmSchema },
      { name: Showing.name, schema: ShowingSchema },
    ]),
  ],
  controllers: [FilmsController],
  providers: [FilmsService],
})
export class FilmsModule {}
