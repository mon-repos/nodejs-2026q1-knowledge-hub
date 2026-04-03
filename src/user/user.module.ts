import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { StorageModule } from 'src/common/storage/storage.module';

@Module({
  controllers: [UserController],
  providers: [UserService],
  imports: [StorageModule],
})
export class UserModule {}
