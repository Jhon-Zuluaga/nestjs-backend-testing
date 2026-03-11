import { Type } from "class-transformer";
import { IsNumber, IsOptional, Min, MinLength } from "class-validator";

export class PaginationDto {

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @Min(1)
    page?: number;

    @IsOptional()
    @IsNumber()
    @Type(() => Number)
    @Min(1)
    limit?: number;
}