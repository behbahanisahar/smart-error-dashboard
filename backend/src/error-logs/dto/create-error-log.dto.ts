import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsArray, IsOptional, IsDate, IsBoolean, ValidateNested, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { ErrorSeverity } from '../entities/error-log.entity';

class ErrorDetailsDto {
  @ApiProperty({ description: 'Error name/type' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Error message' })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({ description: 'Error stack trace', required: false })
  @IsOptional()
  @IsString()
  stack?: string;

  @ApiProperty({ description: 'Error cause', required: false })
  @IsOptional()
  cause?: any;
}

class UserActionDto {
  @ApiProperty({ description: 'User action performed' })
  @IsString()
  @IsNotEmpty()
  action: string;

  @ApiProperty({ description: 'When the action occurred' })
  @IsDate()
  @Type(() => Date)
  timestamp: Date;

  @ApiProperty({ description: 'Element involved in the action', required: false })
  @IsOptional()
  @IsString()
  element?: string;

  @ApiProperty({ description: 'Additional action data', required: false })
  @IsOptional()
  data?: any;
}

class DeviceInfoDto {
  @ApiProperty({ description: 'Platform information' })
  @IsString()
  @IsNotEmpty()
  platform: string;

  @ApiProperty({ description: 'Operating system' })
  @IsString()
  @IsNotEmpty()
  os: string;

  @ApiProperty({ description: 'OS version' })
  @IsString()
  @IsNotEmpty()
  osVersion: string;

  @ApiProperty({ description: 'Device type', enum: ['desktop', 'tablet', 'mobile'] })
  @IsString()
  @IsNotEmpty()
  deviceType: 'desktop' | 'tablet' | 'mobile';

  @ApiProperty({ description: 'Screen resolution' })
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  screenResolution: {
    width: number;
    height: number;
  };

  @ApiProperty({ description: 'Viewport dimensions' })
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  viewport: {
    width: number;
    height: number;
  };
}

class BrowserInfoDto {
  @ApiProperty({ description: 'Browser name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Browser version' })
  @IsString()
  @IsNotEmpty()
  version: string;

  @ApiProperty({ description: 'Browser engine' })
  @IsString()
  @IsNotEmpty()
  engine: string;

  @ApiProperty({ description: 'Engine version' })
  @IsString()
  @IsNotEmpty()
  engineVersion: string;
}

class PerformanceMetricsDto {
  @ApiProperty({ description: 'Page load time in milliseconds' })
  @IsOptional()
  loadTime?: number;

  @ApiProperty({ description: 'DOM content loaded time in milliseconds' })
  @IsOptional()
  domContentLoaded?: number;

  @ApiProperty({ description: 'First contentful paint time in milliseconds' })
  @IsOptional()
  firstContentfulPaint?: number;

  @ApiProperty({ description: 'Largest contentful paint time in milliseconds' })
  @IsOptional()
  largestContentfulPaint?: number;

  @ApiProperty({ description: 'Cumulative layout shift score' })
  @IsOptional()
  cumulativeLayoutShift?: number;
}

class ContextDto {
  @ApiProperty({ description: 'User agent string' })
  @IsString()
  @IsNotEmpty()
  userAgent: string;

  @ApiProperty({ description: 'Current URL' })
  @IsString()
  @IsNotEmpty()
  url: string;

  @ApiProperty({ description: 'Current route' })
  @IsString()
  @IsNotEmpty()
  route: string;

  @ApiProperty({ description: 'User ID if authenticated', required: false })
  @IsOptional()
  @IsString()
  userId?: string;

  @ApiProperty({ description: 'Session identifier' })
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @ApiProperty({ description: 'When the context was captured' })
  @IsDate()
  @Type(() => Date)
  timestamp: Date;

  @ApiProperty({ description: 'User actions leading to the error', type: [UserActionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserActionDto)
  userActions: UserActionDto[];

  @ApiProperty({ description: 'Device information' })
  @IsObject()
  @ValidateNested()
  @Type(() => DeviceInfoDto)
  deviceInfo: DeviceInfoDto;

  @ApiProperty({ description: 'Browser information' })
  @IsObject()
  @ValidateNested()
  @Type(() => BrowserInfoDto)
  browserInfo: BrowserInfoDto;

  @ApiProperty({ description: 'Performance metrics' })
  @IsObject()
  @ValidateNested()
  @Type(() => PerformanceMetricsDto)
  performanceMetrics: PerformanceMetricsDto;
}

export class CreateErrorLogDto {
  @ApiProperty({ description: 'When the error occurred' })
  @IsDate()
  @Type(() => Date)
  timestamp: Date;

  @ApiProperty({ description: 'Error details' })
  @IsObject()
  @ValidateNested()
  @Type(() => ErrorDetailsDto)
  error: ErrorDetailsDto;

  @ApiProperty({ description: 'Contextual information' })
  @IsObject()
  @ValidateNested()
  @Type(() => ContextDto)
  context: ContextDto;

  @ApiProperty({ description: 'Error severity level', enum: ErrorSeverity })
  @IsEnum(ErrorSeverity)
  severity: ErrorSeverity;

  @ApiProperty({ description: 'Tags for categorizing the error', type: [String] })
  @IsArray()
  @IsString({ each: true })
  tags: string[];

  @ApiProperty({ description: 'Whether the error is resolved', default: false })
  @IsBoolean()
  @IsOptional()
  resolved?: boolean;

  @ApiProperty({ description: 'User assigned to handle this error', required: false })
  @IsOptional()
  @IsString()
  assignedTo?: string;

  @ApiProperty({ description: 'Notes about the error', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
