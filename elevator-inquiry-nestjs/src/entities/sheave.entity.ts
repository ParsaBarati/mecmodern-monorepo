import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('sheaves')
export class Sheave {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  model: string;

  @Column('int')
  diameterMm: number;

  @Column('int')
  grooveCount: number;

  @Column('int')
  grooveWidthMm: number;

  @Column('bigint')
  price: number;

  @Column({ default: 'IRT' })
  currency: string;

  @Column('int', { default: 0 })
  stock: number;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
