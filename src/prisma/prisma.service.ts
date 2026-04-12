import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not set`);
  }

  return value;
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    const user = encodeURIComponent(getRequiredEnv('POSTGRES_USER'));
    const password = encodeURIComponent(getRequiredEnv('POSTGRES_PASSWORD'));
    const host = getRequiredEnv('POSTGRES_HOST');
    const port = getRequiredEnv('POSTGRES_PORT');
    const db = encodeURIComponent(getRequiredEnv('POSTGRES_DB'));

    const connectionString = `postgresql://${user}:${password}@${host}:${port}/${db}?schema=public`;

    super({
      adapter: new PrismaPg({
        connectionString,
        max: 10,
        connectionTimeoutMillis: 5_000,
        idleTimeoutMillis: 30_000,
      }),
      omit: {
        user: {
          password: true,
        },
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
