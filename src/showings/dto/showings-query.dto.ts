import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsOptional,
  IsMongoId,
  Matches,
  Max,
  Min,
} from "class-validator";
export class ShowingsQueryDto {
  @ApiPropertyOptional({ pattern: "^[a-fA-F0-9]{24}$" })
  @IsOptional()
  @IsMongoId({
    message: "$property must be an ObjectId (24 hexadecimal characters)",
  })
  filmId?: string;
  @ApiPropertyOptional({
    example: "2027-01-20",
    pattern: "^\\d{4}-\\d{2}-\\d{2}$",
  })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  date?: string;
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Transform(({ value }) => (value === undefined ? undefined : Number(value)))
  @IsInt()
  @Min(1)
  page = 1;
  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Transform(({ value }) => (value === undefined ? undefined : Number(value)))
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;
  @ApiPropertyOptional({ enum: ["asc", "desc"], default: "asc" })
  @IsOptional()
  @IsIn(["asc", "desc"])
  sort: "asc" | "desc" = "asc";
}
