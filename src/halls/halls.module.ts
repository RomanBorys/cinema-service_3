import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Film, FilmSchema } from "../films/schemas/film.schema";
import { Hall, HallSchema } from "../halls/schemas/hall.schema";
import { Showing, ShowingSchema } from "../showings/schemas/showing.schema";
import { HallsService } from "./halls.service";
import { HallsController } from "./halls.controller";
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Hall.name, schema: HallSchema },
      { name: Showing.name, schema: ShowingSchema },
    ]),
  ],
  controllers: [HallsController],
  providers: [HallsService],
})
export class HallsModule {}
