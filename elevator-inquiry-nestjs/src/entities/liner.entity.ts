import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('liners')
export class Liner {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  type: string;

  @Column()
  material: string;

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
