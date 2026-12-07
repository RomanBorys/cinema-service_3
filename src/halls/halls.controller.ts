import { HallResponseDto, HallWithSeatsDto } from "../common/response.dto";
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
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiTags,
} from "@nestjs/swagger";
import { HallsService } from "./halls.service";
import { CreateHallDto } from "./dto/create-hall.dto";
@ApiTags("halls")
@Controller("halls")
export class HallsController {
  constructor(private readonly service: HallsService) {}
  @Post()
  @ApiCreatedResponse({ type: HallResponseDto })
  @ApiBadRequestResponse()
  @ApiConflictResponse()
  create(@Body() dto: CreateHallDto) {
    return this.service.create(dto);
  }
  @Get() @ApiOkResponse({ type: [HallResponseDto] }) findAll() {
    return this.service.findAll();
  }
  @Get(":id")
  @ObjectIdParam()
  @ApiBadRequestResponse()
  @ApiOkResponse({ type: HallWithSeatsDto })
  @ApiNotFoundResponse()
  findOne(@Param("id", ParseObjectIdPipe) id: string) {
    return this.service.findWithSeats(id);
  }
  @Delete(":id")
  @ObjectIdParam()
  @ApiBadRequestResponse()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiNoContentResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse()
  async remove(@Param("id", ParseObjectIdPipe) id: string) {
    await this.service.remove(id);
  }
}
