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

function buildDatabaseUrl(): string {
  const user = encodeURIComponent(getRequiredEnv('POSTGRES_USER'));
  const password = encodeURIComponent(getRequiredEnv('POSTGRES_PASSWORD'));
  const host = getRequiredEnv('POSTGRES_HOST');
  const port = getRequiredEnv('POSTGRES_PORT');
  const db = encodeURIComponent(getRequiredEnv('POSTGRES_DB'));

  return `postgresql://${user}:${password}@${host}:${port}/${db}?schema=public`;
}

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor() {
    super({
      adapter: new PrismaPg({
        connectionString: buildDatabaseUrl(),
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
