import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('components')
export class Component {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string; // e.g., "numberOfStops", "floorHeight"

  @Column()
  label: string; // e.g., "تعداد توقف", "ارتفاع طبقه"

  @Column({ nullable: true })
  unit: string; // e.g., "متر", "عدد", "کیلوگرم"

  @Column({ type: 'text', nullable: true })
  description: string; // توضیحات مولفه

  @Column({
    type: 'text',
    comment: 'Source type: userInput (from form) | formula (calculated from formula) | category (from database category)'
  })
  sourceType: string; // 'userInput' | 'formula' | 'category'

  @Column({
    type: 'simple-json',
    nullable: true,
    comment: 'Configuration based on sourceType. For formula: {formulaId}, for category: {categoryId, field}, for userInput: {fieldName}'
  })
  sourceConfig: {
    formulaId?: number;
    categoryId?: number;
    fieldName?: string;
    field?: string;
  };

  @Column({
    type: 'text',
    comment: 'Usage type: display (show to user) | formula (use in other formulas) | both'
  })
  usageType: string; // 'display' | 'formula' | 'both'

  @Column({
    type: 'text',
    nullable: true,
    comment: 'Where to display if usageType includes display: accessories, building_info, mechanical, etc.'
  })
  displaySection: string;

  @Column({
    type: 'text',
    nullable: true,
    comment: 'Display format/template for user: e.g., "{value} {unit}"'
  })
  displayFormat: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0, comment: 'Calculation order priority (lower number = calculated first)' })
  priority: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

