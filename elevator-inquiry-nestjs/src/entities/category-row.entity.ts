import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('category_rows')
export class CategoryRow {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  categoryId: number;

  @Column({ type: 'simple-json' })
  data: Record<string, any>;

  @Column({ type: 'int', nullable: true, comment: 'Default priority for this row in category (1, 2, or 3)' })
  defaultPriority: number | null;

  @Column({ type: 'varchar', length: 50, nullable: true, comment: 'Model for rail category defaults (T5T9, T5T16, T9T16)' })
  defaultModel: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
