import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('drives')
export class Drive {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  model: string;

  @Column()
  driveType: string;

  @Column('decimal', { precision: 5, scale: 1 })
  powerKw: number;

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
