import { ApiProperty } from '@nestjs/swagger';
import { ErrorLog } from '../entities/error-log.entity';

export class ErrorLogResponseDto {
  @ApiProperty({ description: 'Array of error logs', type: [ErrorLog] })
  data: ErrorLog[];

  @ApiProperty({ description: 'Total number of error logs' })
  total: number;

  @ApiProperty({ description: 'Current page number' })
  page: number;

  @ApiProperty({ description: 'Number of items per page' })
  limit: number;

  @ApiProperty({ description: 'Total number of pages' })
  totalPages: number;
}
