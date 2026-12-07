import { FilmResponseDto } from "../common/response.dto";
import { ParseObjectIdPipe, ObjectIdParam } from "../common/object-id.pipe";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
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
import { FilmsService } from "./films.service";
import { CreateFilmDto } from "./dto/create-film.dto";
import { UpdateFilmDto } from "./dto/update-film.dto";
@ApiTags("films")
@Controller("films")
export class FilmsController {
  constructor(private readonly service: FilmsService) {}
  @Post()
  @ApiCreatedResponse({ type: FilmResponseDto })
  @ApiBadRequestResponse()
  create(@Body() dto: CreateFilmDto) {
    return this.service.create(dto);
  }
  @Get() @ApiOkResponse({ type: [FilmResponseDto] }) findAll() {
    return this.service.findAll();
  }
  @Get(":id")
  @ObjectIdParam()
  @ApiBadRequestResponse()
  @ApiOkResponse({ type: FilmResponseDto })
  @ApiNotFoundResponse()
  findOne(@Param("id", ParseObjectIdPipe) id: string) {
    return this.service.findById(id);
  }
  @Patch(":id")
  @ObjectIdParam()
  @ApiOkResponse({ type: FilmResponseDto })
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  update(
    @Param("id", ParseObjectIdPipe) id: string,
    @Body() dto: UpdateFilmDto,
  ) {
    return this.service.update(id, dto);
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
