import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('lookup_tables')
export class LookupTable {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'simple-json',
    comment: 'The lookup data as key-value pairs or complex objects'
  })
  data: any;

  @Column({ nullable: true })
  sourceSheet: string;

  @Column({ nullable: true })
  sourceRange: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

