import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsEnum, IsBoolean, IsString, IsArray, ValidateNested, IsDate } from 'class-validator';
import { Type } from 'class-transformer';
import { ErrorSeverity } from '../entities/error-log.entity';

class DateRangeDto {
  @ApiProperty({ description: 'Start date for filtering', required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  start?: Date;

  @ApiProperty({ description: 'End date for filtering', required: false })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  end?: Date;
}

export class ErrorLogFilterDto {
  @ApiProperty({ description: 'Filter by error severity', enum: ErrorSeverity, required: false })
  @IsOptional()
  @IsEnum(ErrorSeverity)
  severity?: ErrorSeverity;

  @ApiProperty({ description: 'Filter by resolution status', required: false })
  @IsOptional()
  @IsBoolean()
  resolved?: boolean;

  @ApiProperty({ description: 'Search in error names, messages, and routes', required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ description: 'Filter by assigned user', required: false })
  @IsOptional()
  @IsString()
  assignedTo?: string;

  @ApiProperty({ description: 'Filter by tags', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @ApiProperty({ description: 'Filter by date range', type: DateRangeDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => DateRangeDto)
  dateRange?: DateRangeDto;
}
