import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { ErrorLog, ErrorSeverity } from './entities/error-log.entity';
import { CreateErrorLogDto } from './dto/create-error-log.dto';
import { UpdateErrorLogDto } from './dto/update-error-log.dto';
import { ErrorLogFilterDto } from './dto/error-log-filter.dto';
import { PaginationDto } from './dto/pagination.dto';
import { ErrorLogResponseDto } from './dto/error-log-response.dto';
import { ErrorLogStatsDto } from './dto/error-log-stats.dto';

@Injectable()
export class ErrorLogsService {
  constructor(
    @InjectRepository(ErrorLog)
    private readonly errorLogRepository: Repository<ErrorLog>,
  ) {}

  async create(createErrorLogDto: CreateErrorLogDto): Promise<ErrorLog> {
    const errorLog = this.errorLogRepository.create(createErrorLogDto);
    return await this.errorLogRepository.save(errorLog);
  }

  async findAll(
    filter: ErrorLogFilterDto,
    pagination: PaginationDto,
  ): Promise<ErrorLogResponseDto> {
    const queryBuilder = this.buildQueryBuilder(filter);
    
    // Apply pagination
    const page = pagination.page || 1;
    const limit = Math.min(pagination.limit || 20, 100);
    const offset = (page - 1) * limit;

    // Apply sorting
    if (pagination.sortBy) {
      const order = pagination.sortOrder === 'desc' ? 'DESC' : 'ASC';
      queryBuilder.orderBy(`error_logs.${pagination.sortBy}`, order);
    } else {
      queryBuilder.orderBy('error_logs.timestamp', 'DESC');
    }

    // Get total count
    const total = await queryBuilder.getCount();

    // Get paginated results
    const data = await queryBuilder
      .skip(offset)
      .take(limit)
      .getMany();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string): Promise<ErrorLog> {
    const errorLog = await this.errorLogRepository.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!errorLog) {
      throw new NotFoundException(`Error log with ID ${id} not found`);
    }

    return errorLog;
  }

  async update(id: string, updateErrorLogDto: UpdateErrorLogDto): Promise<ErrorLog> {
    const errorLog = await this.findOne(id);
    
    Object.assign(errorLog, updateErrorLogDto);
    errorLog.updatedAt = new Date();
    
    return await this.errorLogRepository.save(errorLog);
  }

  async remove(id: string): Promise<void> {
    const errorLog = await this.findOne(id);
    await this.errorLogRepository.remove(errorLog);
  }

  async resolve(id: string, notes?: string): Promise<ErrorLog> {
    return await this.update(id, {
      resolved: true,
      notes: notes || 'Resolved by user',
    });
  }

  async assign(id: string, assignedTo: string): Promise<ErrorLog> {
    return await this.update(id, { assignedTo });
  }

  async batchResolve(ids: string[], notes?: string): Promise<ErrorLog[]> {
    const errorLogs = await this.errorLogRepository.findByIds(ids);
    
    if (errorLogs.length !== ids.length) {
      throw new BadRequestException('Some error log IDs were not found');
    }

    const resolvedLogs = errorLogs.map(log => ({
      ...log,
      resolved: true,
      notes: notes || 'Batch resolved',
      updatedAt: new Date(),
    }));

    return await this.errorLogRepository.save(resolvedLogs);
  }

  async batchAssign(ids: string[], assignedTo: string): Promise<ErrorLog[]> {
    const errorLogs = await this.errorLogRepository.findByIds(ids);
    
    if (errorLogs.length !== ids.length) {
      throw new BadRequestException('Some error log IDs were not found');
    }

    const assignedLogs = errorLogs.map(log => ({
      ...log,
      assignedTo,
      updatedAt: new Date(),
    }));

    return await this.errorLogRepository.save(assignedLogs);
  }

  async getStats(): Promise<ErrorLogStatsDto> {
    const total = await this.errorLogRepository.count();
    const resolved = await this.errorLogRepository.count({ where: { resolved: true } });
    const unresolved = total - resolved;

    // Get severity breakdown
    const severityStats = await this.errorLogRepository
      .createQueryBuilder('error_log')
      .select('error_log.severity', 'severity')
      .addSelect('COUNT(*)', 'count')
      .groupBy('error_log.severity')
      .getRawMany();

    const bySeverity = severityStats.reduce((acc, stat) => {
      acc[stat.severity] = parseInt(stat.count);
      return acc;
    }, {} as Record<string, number>);

    // Get tag breakdown
    const tagStats = await this.errorLogRepository
      .createQueryBuilder('error_log')
      .select('unnest(error_log.tags)', 'tag')
      .addSelect('COUNT(*)', 'count')
      .groupBy('tag')
      .orderBy('count', 'DESC')
      .limit(20)
      .getRawMany();

    const byTag = tagStats.reduce((acc, stat) => {
      acc[stat.tag] = parseInt(stat.count);
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      resolved,
      unresolved,
      bySeverity,
      byTag,
    };
  }

  async export(
    filter: ErrorLogFilterDto,
    format: 'json' | 'csv' = 'json',
  ): Promise<string | Buffer> {
    const queryBuilder = this.buildQueryBuilder(filter);
    const errorLogs = await queryBuilder.getMany();

    if (format === 'csv') {
      return this.convertToCsv(errorLogs);
    }

    return JSON.stringify(errorLogs, null, 2);
  }

  private buildQueryBuilder(filter: ErrorLogFilterDto): SelectQueryBuilder<ErrorLog> {
    const queryBuilder = this.errorLogRepository
      .createQueryBuilder('error_log')
      .leftJoinAndSelect('error_log.user', 'user');

    if (filter.severity) {
      queryBuilder.andWhere('error_log.severity = :severity', { severity: filter.severity });
    }

    if (filter.resolved !== undefined) {
      queryBuilder.andWhere('error_log.resolved = :resolved', { resolved: filter.resolved });
    }

    if (filter.search) {
      queryBuilder.andWhere(
        '(error_log.error->>\'name\' ILIKE :search OR error_log.error->>\'message\' ILIKE :search OR error_log.context->>\'route\' ILIKE :search)',
        { search: `%${filter.search}%` }
      );
    }

    if (filter.assignedTo) {
      queryBuilder.andWhere('error_log.assignedTo = :assignedTo', { assignedTo: filter.assignedTo });
    }

    if (filter.tags && filter.tags.length > 0) {
      queryBuilder.andWhere('error_log.tags && :tags', { tags: filter.tags });
    }

    if (filter.dateRange) {
      if (filter.dateRange.start) {
        queryBuilder.andWhere('error_log.timestamp >= :startDate', { startDate: filter.dateRange.start });
      }
      if (filter.dateRange.end) {
        queryBuilder.andWhere('error_log.timestamp <= :endDate', { endDate: filter.dateRange.end });
      }
    }

    return queryBuilder;
  }

  private convertToCsv(errorLogs: ErrorLog[]): string {
    const headers = [
      'ID',
      'Timestamp',
      'Error Name',
      'Error Message',
      'Severity',
      'Status',
      'Route',
      'Device Type',
      'Browser',
      'OS',
      'Tags',
      'Assigned To',
      'Notes',
      'Created At',
    ];

    const rows = errorLogs.map(log => [
      log.id,
      log.timestamp.toISOString(),
      log.error.name,
      log.error.message,
      log.severity,
      log.resolved ? 'Resolved' : 'Open',
      log.context.route,
      log.context.deviceInfo.deviceType,
      log.context.browserInfo.name,
      log.context.deviceInfo.os,
      log.tags.join(', '),
      log.assignedTo || '',
      log.notes || '',
      log.createdAt.toISOString(),
    ]);

    const csvContent = [headers, ...rows]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    return csvContent;
  }
}
