import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Film } from "./schemas/film.schema";
import { Showing } from "../showings/schemas/showing.schema";
import { CreateFilmDto } from "./dto/create-film.dto";
import { UpdateFilmDto } from "./dto/update-film.dto";
import { FilmResponseDto } from "../common/response.dto";
@Injectable()
export class FilmsService {
  constructor(
    @InjectModel(Film.name) private readonly films: Model<Film>,
    @InjectModel(Showing.name) private readonly showings: Model<Showing>,
  ) {}
  async create(dto: CreateFilmDto) {
    return new FilmResponseDto(await this.films.create(dto));
  }
  async findAll() {
    return (await this.films.find().sort({ _id: 1 }).exec()).map(
      (f) => new FilmResponseDto(f),
    );
  }
  async findById(id: string) {
    const film = await this.films.findById(id).exec();
    if (!film) throw new NotFoundException("Film not found");
    return new FilmResponseDto(film);
  }
  async update(id: string, dto: UpdateFilmDto) {
    const film = await this.films
      .findByIdAndUpdate(id, { $set: dto }, { new: true, runValidators: true })
      .exec();
    if (!film) throw new NotFoundException("Film not found");
    return new FilmResponseDto(film);
  }
  async remove(id: string) {
    if (!(await this.films.exists({ _id: id })))
      throw new NotFoundException("Film not found");
    if (await this.showings.exists({ film: id }))
      throw new ConflictException("Film is referenced by a showing");
    if (!(await this.films.deleteOne({ _id: id })).deletedCount)
      throw new NotFoundException("Film not found");
  }
}
