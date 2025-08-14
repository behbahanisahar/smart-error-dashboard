import { ApiProperty } from '@nestjs/swagger';

export class ErrorLogStatsDto {
  @ApiProperty({ description: 'Total number of error logs' })
  total: number;

  @ApiProperty({ description: 'Number of resolved errors' })
  resolved: number;

  @ApiProperty({ description: 'Number of unresolved errors' })
  unresolved: number;

  @ApiProperty({ description: 'Breakdown by severity level' })
  bySeverity: Record<string, number>;

  @ApiProperty({ description: 'Breakdown by tags' })
  byTag: Record<string, number>;
}
