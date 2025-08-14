import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  CreateDateColumn, 
  UpdateDateColumn,
  Index,
  ManyToOne,
  JoinColumn
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { IsString, IsNotEmpty, IsEnum, IsArray, IsOptional, IsDate, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

@Entity('error_logs')
@Index(['timestamp'])
@Index(['severity'])
@Index(['resolved'])
@Index(['userId'])
@Index(['createdAt'])
export class ErrorLog {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ description: 'Unique identifier for the error log' })
  id: string;

  @Column({ type: 'timestamp' })
  @IsDate()
  @ApiProperty({ description: 'When the error occurred' })
  timestamp: Date;

  @Column('jsonb')
  @IsNotEmpty()
  @ApiProperty({ description: 'Error details including name, message, and stack trace' })
  error: {
    name: string;
    message: string;
    stack?: string;
    cause?: any;
  };

  @Column('jsonb')
  @IsNotEmpty()
  @ApiProperty({ description: 'Contextual information about the error' })
  context: {
    userAgent: string;
    url: string;
    route: string;
    userId?: string;
    sessionId: string;
    timestamp: Date;
    userActions: Array<{
      action: string;
      timestamp: Date;
      element?: string;
      data?: any;
    }>;
    deviceInfo: {
      platform: string;
      os: string;
      osVersion: string;
      deviceType: 'desktop' | 'tablet' | 'mobile';
      screenResolution: {
        width: number;
        height: number;
      };
      viewport: {
        width: number;
        height: number;
      };
    };
    browserInfo: {
      name: string;
      version: string;
      engine: string;
      engineVersion: string;
    };
    performanceMetrics: {
      loadTime: number;
      domContentLoaded: number;
      firstContentfulPaint: number;
      largestContentfulPaint: number;
      cumulativeLayoutShift: number;
    };
  };

  @Column({
    type: 'enum',
    enum: ErrorSeverity,
    default: ErrorSeverity.MEDIUM
  })
  @IsEnum(ErrorSeverity)
  @ApiProperty({ 
    description: 'Error severity level',
    enum: ErrorSeverity,
    example: ErrorSeverity.MEDIUM
  })
  severity: ErrorSeverity;

  @Column('text', { array: true, default: [] })
  @IsArray()
  @IsString({ each: true })
  @ApiProperty({ description: 'Tags for categorizing the error' })
  tags: string[];

  @Column({ default: false })
  @IsBoolean()
  @ApiProperty({ description: 'Whether the error has been resolved' })
  resolved: boolean;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'User assigned to handle this error' })
  assignedTo?: string;

  @Column('text', { nullable: true })
  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Notes about the error or resolution' })
  notes?: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'User ID who reported the error' })
  userId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @CreateDateColumn()
  @ApiProperty({ description: 'When the error log was created' })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ description: 'When the error log was last updated' })
  updatedAt: Date;

  // Virtual columns for statistics
  @Column({ select: false, insert: false, update: false })
  count?: number;

  @Column({ select: false, insert: false, update: false })
  percentage?: number;
}
