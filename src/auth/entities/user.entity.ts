import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Role } from '../../roles/role.enum';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid') id: string;

  @Column({ unique: true }) username: string;

  @Column() passwordHash: string;

  @Column({ type: 'enum', enum: Role, default: Role.CASHIER })
  role: Role;

  // ✅ image file ရဲ့ relative path ကို သိမ်း
  @Column({ nullable: true })
  avatarPath?: string;

  @CreateDateColumn() createdAt: Date;
  @UpdateDateColumn() updatedAt: Date;
}
