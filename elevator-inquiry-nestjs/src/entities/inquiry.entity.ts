import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('inquiries')
export class Inquiry {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  inquiryNumber: string; // e.g., INQ-20240101-001

  @Column()
  userId: number;

  @ManyToOne(() => User, user => user.inquiries)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'json' })
  formData: any; // All form data as JSON

  @Column({ nullable: true })
  invoiceTypes: string; // Comma-separated list

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  totalPrice: number;

  @Column({ default: 'pending' })
  status: string; // pending, in_progress, completed, cancelled

  @Column({ nullable: true, type: 'text' })
  adminNote: string; // Notes from admin

  @Column({ nullable: true })
  assignedToAdmin: number; // Admin user ID

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
