import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('formulas')
export class Formula {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'text' })
  formula: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'text',
    comment: 'Target section where formula result will be displayed: accessories, building_info, etc.'
  })
  targetSection: string;

  @Column({
    type: 'text',
    nullable: true,
    comment: 'Specific field name in the target section where result will be shown'
  })
  targetField: string;

  @Column({
    type: 'simple-json',
    nullable: true,
    comment: 'Mapping of variables used in formula to their sources: {variableName: {source: "userInput"|"category"|"calculated", sourceId: number, sourceField: string}}'
  })
  variableMappings: Record<string, {
    source: 'userInput' | 'category' | 'calculated';
    sourceId?: number;
    sourceField?: string;
    description?: string;
  }>;

  @Column({
    type: 'text',
    nullable: true,
    comment: 'Type of calculation: arithmetic, conditional, lookup, aggregate'
  })
  calculationType: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

