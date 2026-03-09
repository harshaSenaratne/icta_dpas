import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { of } from 'rxjs';
import { PermitApplication } from './entities/permit-application.entity';
import { PermitsController } from './permits.controller';
import { PermitsService } from './permits.service';

const kafkaEnabled = Boolean(process.env.KAFKA_BROKER);

@Module({
  imports: [
    TypeOrmModule.forFeature([PermitApplication]),
    ...(kafkaEnabled
      ? [
          ClientsModule.register([
            {
              name: 'KAFKA_PERMITS_PRODUCER',
              transport: Transport.KAFKA,
              options: {
                client: {
                  clientId: process.env.KAFKA_CLIENT_ID ?? 'dpas-permits-service',
                  brokers: [process.env.KAFKA_BROKER as string],
                },
                producer: {
                  allowAutoTopicCreation: true,
                },
              },
            },
          ]),
        ]
      : []),
  ],
  controllers: [PermitsController],
  providers: [
    PermitsService,
    ...(kafkaEnabled
      ? []
      : [
          {
            provide: 'KAFKA_PERMITS_PRODUCER',
            useValue: {
              connect: async () => undefined,
              close: async () => undefined,
              emit: () => of(null),
            },
          },
        ]),
  ],
})
export class PermitsModule {}
