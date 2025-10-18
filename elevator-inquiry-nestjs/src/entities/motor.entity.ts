import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('motors')
export class Motor {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  brand: string;

  @Column()
  model: string;

  @Column()
  system: string; // 'geared' or 'gearless'

  @Column({ nullable: true })
  country: string; // Country of manufacturer

  @Column({ nullable: true })
  ratioAllowed: string;

  @Column('decimal', { precision: 3, scale: 1 })
  speedMin: number;

  @Column('decimal', { precision: 3, scale: 1 })
  speedMax: number;

  @Column('int', { nullable: true })
  ratedLoadMin: number;

  @Column('int', { nullable: true })
  ratedLoadMax: number;

  @Column('int', { nullable: true })
  totalRiseMin: number;

  @Column('int', { nullable: true })
  totalRiseMax: number;

  @Column('int', { nullable: true })
  sheaveDiaMinMm: number;

  @Column('int', { nullable: true })
  sheaveDiaMaxMm: number;

  @Column('int', { nullable: true })
  ropeCountMin: number;

  @Column('int', { nullable: true })
  ropeCountMax: number;

  @Column({ nullable: true })
  driveCompat: string;

  @Column('decimal', { precision: 5, scale: 1 })
  powerKw: number;

  @Column('bigint')
  price: number;

  @Column({ default: 'IRT' })
  currency: string;

  @Column('int', { default: 0 })
  stock: number;

  @Column({ nullable: true })
  notes: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
