import { BadRequestException, Injectable, PipeTransform } from "@nestjs/common";
import { ApiParam } from "@nestjs/swagger";
export const OBJECT_ID_PATTERN = "^[a-fA-F0-9]{24}$";
export const ObjectIdParam = () =>
  ApiParam({
    name: "id",
    schema: { type: "string", pattern: OBJECT_ID_PATTERN },
    description: "MongoDB ObjectId (24 hexadecimal characters)",
  });
@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!new RegExp(OBJECT_ID_PATTERN).test(value)) {
      throw new BadRequestException(
        "id must be a valid ObjectId (24 hexadecimal characters)",
      );
    }
    return value;
  }
}
