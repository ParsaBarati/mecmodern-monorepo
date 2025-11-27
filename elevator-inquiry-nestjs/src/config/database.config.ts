import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Inquiry } from '../entities/inquiry.entity';
import { Category } from '../entities/category.entity';
import { CategoryRow } from '../entities/category-row.entity';
import { Formula } from '../entities/formula.entity';
import { Component } from '../entities/component.entity';
import { LookupTable } from '../entities/lookup-table.entity';

/**
 * Database Configuration
 * 
 * To use PostgreSQL:
 * 1. Make sure PostgreSQL is installed and running
 * 2. Create a database named 'Elevator' 
 * 3. Update the credentials below if needed
 * 
 * Default PostgreSQL credentials:
 * - Host: localhost
 * - Port: 5432
 * - Username: postgres
 * - Password: 123456
 * - Database: Elevator
 */

/**
 * PostgreSQL Configuration (Currently Active)
 */
export const DatabaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.PG_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.USERNAME_PG_DB || 'postgres',
  password: process.env.PASSWORD_PG_DB || '123456',
  database: process.env.DATABASE_PG_DB || 'Elevator',
  
  entities: [User, Inquiry, Category, CategoryRow, Formula, Component, LookupTable],
  migrations: ['dist/migrations/*.js'],
  synchronize: true, // Auto-create tables - Only for development! Set to false in production
  dropSchema: false, // ✅ DISABLED: Keeps existing data safe
  logging: false, // Disabled for cleaner logs
  
  // Connection pool settings
  extra: {
    max: 10, // Maximum number of connections
    idleTimeoutMillis: 30000,
  },
};

/**
 * SQLite Configuration (For Local Development - Disabled)
 */
/*
export const DatabaseConfig: TypeOrmModuleOptions = {
  type: 'sqljs',
  location: 'elevator_inquiry.db',
  autoSave: true,
  entities: [User, Inquiry, Category, CategoryRow, Formula, Component, LookupTable],
  synchronize: true,
};
*/

