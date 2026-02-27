import { Field, ID, InputType, PartialType } from "@nestjs/graphql";

import { IsMongoId, IsOptional } from "class-validator";
import { CreateServiceInput } from "./create-service.dto";

@InputType()
export class UpdateServiceDto extends PartialType(CreateServiceInput) {}