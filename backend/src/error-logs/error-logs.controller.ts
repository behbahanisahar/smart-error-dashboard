import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { ErrorLogsService } from './error-logs.service';
import { CreateErrorLogDto } from './dto/create-error-log.dto';
import { UpdateErrorLogDto } from './dto/update-error-log.dto';
import { ErrorLogFilterDto } from './dto/error-log-filter.dto';
import { PaginationDto } from './dto/pagination.dto';
import { ErrorLogResponseDto } from './dto/error-log-response.dto';
import { ErrorLogStatsDto } from './dto/error-log-stats.dto';
import { ErrorLog } from './entities/error-log.entity';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';

@ApiTags('error-logs')
@Controller('error-logs')
export class ErrorLogsController {
  constructor(private readonly errorLogsService: ErrorLogsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new error log' })
  @ApiResponse({ 
    status: 201, 
    description: 'Error log created successfully',
    type: ErrorLog 
  })
  @ApiResponse({ status: 400, description: 'Bad request' })
  create(@Body() createErrorLogDto: CreateErrorLogDto): Promise<ErrorLog> {
    return this.errorLogsService.create(createErrorLogDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DEVELOPER, UserRole.VIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all error logs with filtering and pagination' })
  @ApiResponse({ 
    status: 200, 
    description: 'Error logs retrieved successfully',
    type: ErrorLogResponseDto 
  })
  @ApiQuery({ name: 'severity', required: false, enum: ['low', 'medium', 'high', 'critical'] })
  @ApiQuery({ name: 'resolved', required: false, type: Boolean })
  @ApiQuery({ name: 'search', required: false, type: String })
  @ApiQuery({ name: 'assignedTo', required: false, type: String })
  @ApiQuery({ name: 'tags', required: false, type: [String] })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'sortBy', required: false, type: String })
  @ApiQuery({ name: 'sortOrder', required: false, enum: ['asc', 'desc'] })
  findAll(
    @Query() filter: ErrorLogFilterDto,
    @Query() pagination: PaginationDto,
  ): Promise<ErrorLogResponseDto> {
    return this.errorLogsService.findAll(filter, pagination);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DEVELOPER, UserRole.VIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get error log statistics' })
  @ApiResponse({ 
    status: 200, 
    description: 'Statistics retrieved successfully',
    type: ErrorLogStatsDto 
  })
  getStats(): Promise<ErrorLogStatsDto> {
    return this.errorLogsService.getStats();
  }

  @Get('export')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DEVELOPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Export error logs' })
  @ApiResponse({ status: 200, description: 'Export successful' })
  @ApiQuery({ name: 'format', required: false, enum: ['json', 'csv'] })
  async export(
    @Query() filter: ErrorLogFilterDto,
    @Query('format') format: 'json' | 'csv' = 'json',
    @Res() res: Response,
  ): Promise<void> {
    const data = await this.errorLogsService.export(filter, format);
    
    if (format === 'csv') {
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="error-logs-${new Date().toISOString().split('T')[0]}.csv"`);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="error-logs-${new Date().toISOString().split('T')[0]}.json"`);
    }
    
    res.status(HttpStatus.OK).send(data);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DEVELOPER, UserRole.VIEWER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get error log by ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Error log retrieved successfully',
    type: ErrorLog 
  })
  @ApiResponse({ status: 404, description: 'Error log not found' })
  findOne(@Param('id') id: string): Promise<ErrorLog> {
    return this.errorLogsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DEVELOPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update error log' })
  @ApiResponse({ 
    status: 200, 
    description: 'Error log updated successfully',
    type: ErrorLog 
  })
  @ApiResponse({ status: 404, description: 'Error log not found' })
  update(
    @Param('id') id: string,
    @Body() updateErrorLogDto: UpdateErrorLogDto,
  ): Promise<ErrorLog> {
    return this.errorLogsService.update(id, updateErrorLogDto);
  }

  @Patch(':id/resolve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DEVELOPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Mark error log as resolved' })
  @ApiResponse({ 
    status: 200, 
    description: 'Error log resolved successfully',
    type: ErrorLog 
  })
  @ApiResponse({ status: 404, description: 'Error log not found' })
  resolve(
    @Param('id') id: string,
    @Body('notes') notes?: string,
  ): Promise<ErrorLog> {
    return this.errorLogsService.resolve(id, notes);
  }

  @Patch(':id/assign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DEVELOPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Assign error log to user' })
  @ApiResponse({ 
    status: 200, 
    description: 'Error log assigned successfully',
    type: ErrorLog 
  })
  @ApiResponse({ status: 404, description: 'Error log not found' })
  assign(
    @Param('id') id: string,
    @Body('assignedTo') assignedTo: string,
  ): Promise<ErrorLog> {
    return this.errorLogsService.assign(id, assignedTo);
  }

  @Post('batch-resolve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DEVELOPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Batch resolve multiple error logs' })
  @ApiResponse({ 
    status: 200, 
    description: 'Error logs resolved successfully',
    type: [ErrorLog] 
  })
  batchResolve(
    @Body('ids') ids: string[],
    @Body('notes') notes?: string,
  ): Promise<ErrorLog[]> {
    return this.errorLogsService.batchResolve(ids, notes);
  }

  @Post('batch-assign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.DEVELOPER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Batch assign multiple error logs' })
  @ApiResponse({ 
    status: 200, 
    description: 'Error logs assigned successfully',
    type: [ErrorLog] 
  })
  batchAssign(
    @Body('ids') ids: string[],
    @Body('assignedTo') assignedTo: string,
  ): Promise<ErrorLog[]> {
    return this.errorLogsService.batchAssign(ids, assignedTo);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete error log' })
  @ApiResponse({ status: 200, description: 'Error log deleted successfully' })
  @ApiResponse({ status: 404, description: 'Error log not found' })
  remove(@Param('id') id: string): Promise<void> {
    return this.errorLogsService.remove(id);
  }
}
