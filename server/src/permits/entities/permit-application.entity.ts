import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { PermitStatus } from '../enums/permit-status.enum';

@Entity('permit_applications')
export class PermitApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100 })
  citizenId: string;

  @Column({ type: 'varchar', length: 255 })
  businessName: string;

  @Column({ type: 'varchar', length: 100 })
  permitType: string;

  @Column({
    type: 'enum',
    enum: PermitStatus,
    default: PermitStatus.SUBMITTED,
  })
  status: PermitStatus;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
