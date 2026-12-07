import { plainToInstance } from "class-transformer";
import {
  IsIn,
  IsInt,
  IsString,
  Matches,
  Max,
  Min,
  validateSync,
} from "class-validator";

class EnvironmentVariables {
  @IsIn(["development", "production", "test"]) NODE_ENV = "development";
  @IsInt() @Min(1) @Max(65535) PORT = 3000;
  @IsString()
  @Matches(/^mongodb(?:\+srv)?:\/\/\S+$/, {
    message: "MONGODB_URI must be a MongoDB connection string",
  })
  MONGODB_URI: string;
}
export function validateEnvironment(config: Record<string, unknown>) {
  const values = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(values);
  if (errors.length)
    throw new Error(
      "Invalid environment configuration: " +
        errors
          .map((e) => Object.values(e.constraints ?? {}).join(", "))
          .join("; "),
    );
  return values;
}
