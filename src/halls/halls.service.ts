import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Hall, hallSeats } from "./schemas/hall.schema";
import { Showing } from "../showings/schemas/showing.schema";
import { CreateHallDto } from "./dto/create-hall.dto";
import { HallResponseDto, HallWithSeatsDto } from "../common/response.dto";
@Injectable()
export class HallsService {
  constructor(
    @InjectModel(Hall.name) private readonly halls: Model<Hall>,
    @InjectModel(Showing.name) private readonly showings: Model<Showing>,
  ) {}
  async create(dto: CreateHallDto) {
    await this.halls.init();
    try {
      return new HallResponseDto(await this.halls.create(dto));
    } catch (e) {
      if ((e as { code?: number }).code === 11000)
        throw new ConflictException("Hall name already exists");
      throw e;
    }
  }
  async findAll() {
    return (await this.halls.find().sort({ _id: 1 }).exec()).map(
      (h) => new HallResponseDto(h),
    );
  }
  async findWithSeats(id: string) {
    const hall = await this.halls.findById(id).exec();
    if (!hall) throw new NotFoundException("Hall not found");
    return new HallWithSeatsDto(hall, hallSeats(hall));
  }
  async remove(id: string) {
    if (!(await this.halls.exists({ _id: id })))
      throw new NotFoundException("Hall not found");
    if (await this.showings.exists({ hall: id }))
      throw new ConflictException("Hall is referenced by a showing");
    if (!(await this.halls.deleteOne({ _id: id })).deletedCount)
      throw new NotFoundException("Hall not found");
  }
}
