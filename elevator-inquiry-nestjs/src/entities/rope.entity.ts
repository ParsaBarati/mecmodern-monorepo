import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('ropes')
export class Rope {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  brand: string;

  @Column('int')
  ropeDiaMm: number;

  @Column('bigint')
  pricePerMeter: number;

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
