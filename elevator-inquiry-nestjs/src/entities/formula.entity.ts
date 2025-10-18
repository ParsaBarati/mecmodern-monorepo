import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('formulas')
export class Formula {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({
    type: 'text',
    comment: 'Category of formula: building_info, part_selection, quantity_calculation, price_lookup, total_price, motor_matching'
  })
  category: string;

  @Column({ type: 'text' })
  formula: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'simple-json',
    nullable: true,
    comment: 'Array of input parameter names required for this formula'
  })
  inputs: string[];

  @Column({
    type: 'simple-json',
    nullable: true,
    comment: 'Output parameter name produced by this formula'
  })
  outputs: any;

  @Column({ nullable: true })
  part: string;

  @Column({ nullable: true })
  field: string;

  @Column({ nullable: true })
  sheet: string;

  @Column({ nullable: true })
  cell: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

