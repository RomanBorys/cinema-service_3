import { BookingResponseDto, BookableSeatDto } from "../common/response.dto";
import { ShowingResponseDto } from "./dto/showing-response.dto";
import { ParseObjectIdPipe, ObjectIdParam } from "../common/object-id.pipe";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiNoContentResponse,
  ApiQuery,
  ApiTags,
} from "@nestjs/swagger";
import { ShowingsService } from "./showings.service";
import { CreateShowingDto } from "./dto/create-showing.dto";
import { CreateBookingDto } from "./dto/create-booking.dto";
import { ShowingsQueryDto } from "./dto/showings-query.dto";
import { PaginatedShowingsDto } from "./dto/showing-response.dto";
@ApiTags("showings", "bookings")
@Controller()
export class ShowingsController {
  constructor(private readonly service: ShowingsService) {}
  @Post("showings")
  @ApiCreatedResponse({ type: ShowingResponseDto })
  @ApiBadRequestResponse()
  create(@Body() dto: CreateShowingDto) {
    return this.service.create(dto);
  }
  @Get("showings")
  @ApiOkResponse({ type: PaginatedShowingsDto })
  @ApiBadRequestResponse()
  @ApiQuery({
    name: "filmId",
    required: false,
    schema: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
  })
  @ApiQuery({ name: "date", required: false, example: "2027-01-20" })
  @ApiQuery({ name: "page", required: false, type: Number, example: 1 })
  @ApiQuery({ name: "limit", required: false, type: Number, example: 20 })
  @ApiQuery({ name: "sort", required: false, enum: ["asc", "desc"] })
  findAll(@Query() query: ShowingsQueryDto) {
    return this.service.findAll(query);
  }
  @Get("showings/:id")
  @ObjectIdParam()
  @ApiBadRequestResponse()
  @ApiOkResponse({ type: ShowingResponseDto })
  @ApiNotFoundResponse()
  findOne(@Param("id", ParseObjectIdPipe) id: string) {
    return this.service.findById(id);
  }
  @Get("showings/:id/seats")
  @ObjectIdParam()
  @ApiBadRequestResponse()
  @ApiOkResponse({ type: [BookableSeatDto] })
  @ApiNotFoundResponse()
  seats(@Param("id", ParseObjectIdPipe) id: string) {
    return this.service.getSeats(id);
  }
  @Post("showings/:id/bookings")
  @ObjectIdParam()
  @ApiCreatedResponse({ type: BookingResponseDto })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse()
  createBooking(
    @Param("id", ParseObjectIdPipe) id: string,
    @Body() dto: CreateBookingDto,
  ) {
    return this.service.createBooking(id, dto);
  }
  @Get("showings/:id/bookings")
  @ObjectIdParam()
  @ApiBadRequestResponse()
  @ApiOkResponse({ type: [BookingResponseDto] })
  @ApiNotFoundResponse()
  bookingsForShowing(@Param("id", ParseObjectIdPipe) id: string) {
    return this.service.findBookingsForShowing(id);
  }
  @Get("bookings")
  @ApiOkResponse({ type: [BookingResponseDto] })
  allBookings() {
    return this.service.findAllBookings();
  }
  @Delete("bookings/:id")
  @ObjectIdParam()
  @ApiBadRequestResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  async deleteBooking(@Param("id", ParseObjectIdPipe) id: string) {
    await this.service.deleteBooking(id);
  }
}
