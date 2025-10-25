import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Inquiry } from './inquiry.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  // Admin fields
  @Column({ nullable: true })
  username: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  password: string;

  @Column({ nullable: true })
  role: string;

  // User fields
  @Column({ nullable: true })
  fullName: string;

  @Column({ nullable: true, unique: true })
  mobile: string;

  @Column({ type: 'varchar', nullable: true, default: null })
  otpCode: string | null;

  @Column({ type: 'timestamp', nullable: true, default: null })
  otpExpiry: Date | null;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Inquiry, inquiry => inquiry.user)
  inquiries: Inquiry[];
}
