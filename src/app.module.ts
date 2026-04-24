import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { StorageModule } from './common/storage/storage.module';
import { CategoryModule } from './category/category.module';
import { UserModule } from './user/user.module';
import { ArticleModule } from './article/article.module';
import { CommentModule } from './comment/comment.module';
import { ConfigModule } from '@nestjs/config';
//import { RequestLoggerMiddleware } from './common/request-logger/request-logger.middleware';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { APP_GUARD } from '@nestjs/core';
import { AuthGuard } from './auth/guards/auth/auth.guard';
import { AppLoggerService } from './common/logger/app-logger/app-logger.service';
import { HttpLoggerMiddleware } from './common/http-logger/http-logger.middleware';

@Module({
  imports: [
    StorageModule,
    CategoryModule,
    UserModule,
    ArticleModule,
    CommentModule,
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    AuthGuard,
    { provide: APP_GUARD, useExisting: AuthGuard },
    AppLoggerService,
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    //consumer.apply(RequestLoggerMiddleware).forRoutes('*');
    consumer.apply(HttpLoggerMiddleware).forRoutes('*');
  }
}
