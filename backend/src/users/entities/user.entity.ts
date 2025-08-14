import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, IsEnum, IsOptional } from 'class-validator';

export enum UserRole {
  ADMIN = 'admin',
  DEVELOPER = 'developer',
  VIEWER = 'viewer'
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  @ApiProperty({ description: 'Unique identifier for the user' })
  id: string;

  @Column({ unique: true })
  @IsEmail()
  @ApiProperty({ description: 'User email address' })
  email: string;

  @Column()
  @IsString()
  @ApiProperty({ description: 'User full name' })
  name: string;

  @Column()
  @IsString()
  password: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.VIEWER
  })
  @IsEnum(UserRole)
  @ApiProperty({ 
    description: 'User role',
    enum: UserRole,
    example: UserRole.VIEWER
  })
  role: UserRole;

  @CreateDateColumn()
  @ApiProperty({ description: 'When the user was created' })
  createdAt: Date;

  @UpdateDateColumn()
  @ApiProperty({ description: 'When the user was last updated' })
  updatedAt: Date;

  @Column({ nullable: true })
  @IsOptional()
  @IsString()
  lastLogin?: Date;
}
