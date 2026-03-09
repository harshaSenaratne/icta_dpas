import {
  BadRequestException,
  Inject,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { firstValueFrom } from 'rxjs';
import { Repository } from 'typeorm';
import { CreatePermitDto } from './dto/create-permit.dto';
import { PermitApplication } from './entities/permit-application.entity';
import { PermitStatus } from './enums/permit-status.enum';

@Injectable()
export class PermitsService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PermitsService.name);
  private kafkaConnected = false;
  private readonly kafkaEnabled = Boolean(process.env.KAFKA_BROKER);
  private readonly validTransitions: Record<PermitStatus, PermitStatus[]> = {
    [PermitStatus.SUBMITTED]: [PermitStatus.UNDER_REVIEW],
    [PermitStatus.UNDER_REVIEW]: [PermitStatus.APPROVED, PermitStatus.REJECTED],
    [PermitStatus.APPROVED]: [],
    [PermitStatus.REJECTED]: [],
  };

  constructor(
    @InjectRepository(PermitApplication)
    private readonly permitRepository: Repository<PermitApplication>,
    @Inject('KAFKA_PERMITS_PRODUCER')
    private readonly kafkaClient: ClientKafka,
  ) {}

  async onModuleInit(): Promise<void> {
    if (!this.kafkaEnabled) {
      this.logger.log('Kafka disabled KAFKA_BROKER not set.');
      return;
    }

    try {
      await this.kafkaClient.connect();
      this.kafkaConnected = true;
    } catch (error) {
      this.kafkaConnected = false;
      this.logger.warn(
        `Kafka connection failed. Continuing without event publishing. ${error instanceof Error ? error.message : ''}`.trim(),
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (!this.kafkaConnected) {
      return;
    }
    await this.kafkaClient.close();
  }

  async create(createPermitDto: CreatePermitDto): Promise<PermitApplication> {
    const permit = this.permitRepository.create({
      ...createPermitDto,
      status: PermitStatus.SUBMITTED,
    });

    const savedPermit = await this.permitRepository.save(permit);

    if (!this.kafkaConnected) {
      return savedPermit;
    }

    try {
      await firstValueFrom(
        this.kafkaClient.emit('permit.application.submitted', {
          eventType: 'PermitApplicationSubmitted',
          occurredAt: new Date().toISOString(),
          permit: savedPermit,
        }),
      );
    } catch (error) {
      this.logger.error(
        `Failed to publish Kafka event for permit ${savedPermit.id}`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    return savedPermit;
  }

  async findAll(status?: PermitStatus): Promise<PermitApplication[]> {
    if (status) {
      return this.permitRepository.find({
        where: { status },
        order: { createdAt: 'DESC' },
      });
    }

    return this.permitRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<PermitApplication> {
    const permit = await this.permitRepository.findOne({ where: { id } });

    if (!permit) {
      throw new NotFoundException(`Permit with id ${id} not found`);
    }

    return permit;
  }

  async updateStatus(
    id: string,
    newStatus: PermitStatus,
  ): Promise<PermitApplication> {
    const permit = await this.findOne(id);
    const oldStatus = permit.status;

    const allowedStatuses = this.validTransitions[oldStatus];
    if (!allowedStatuses.includes(newStatus)) {
      throw new BadRequestException(
        `Invalid status transition from ${oldStatus} to ${newStatus}`,
      );
    }

    permit.status = newStatus;
    const updatedPermit = await this.permitRepository.save(permit);

    const statusChangedEvent = {
      permitId: updatedPermit.id,
      oldStatus,
      newStatus,
      timestamp: new Date().toISOString(),
    };

    this.logger.log(
      `PermitStatusChanged ${JSON.stringify(statusChangedEvent)}`,
    );

    if (!this.kafkaConnected) {
      return updatedPermit;
    }

    try {
      await firstValueFrom(
        this.kafkaClient.emit('permit.status.changed', {
          ...statusChangedEvent,
        }),
      );
    } catch (error) {
      this.logger.error(
        `Failed to publish PermitStatusChanged event for permit ${updatedPermit.id}`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    return updatedPermit;
  }
}
