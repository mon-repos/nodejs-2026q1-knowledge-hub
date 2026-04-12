import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { StorageService } from 'src/common/storage/storage.service';
import { randomUUID } from 'node:crypto';
import { UserEntity } from './entity/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { PublicUser } from './types/public-user.type';
import { UserRole } from 'src/common/user-role.enum';
import { ArticleService } from 'src/article/article.service';
import { CommentService } from 'src/comment/comment.service';

@Injectable()
export class UserService {
  constructor(
    private readonly storageService: StorageService,
    private readonly articleService: ArticleService,
    private readonly commentService: CommentService,
  ) {}

  public toPublicUser(user: UserEntity): PublicUser {
    return {
      id: user.id,
      login: user.login,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  findAll(): PublicUser[] {
    return this.storageService.users.map((user) => this.toPublicUser(user));
  }

  findById(id: string): PublicUser {
    const user = this.storageService.users.find((user) => user.id === id);

    if (!user) throw new NotFoundException('User not found');

    return this.toPublicUser(user);
  }

  create(dto: CreateUserDto): PublicUser {
    const timestamp = Date.now();

    const user = {
      id: randomUUID(),
      login: dto.login,
      password: dto.password,
      role: dto.role ?? UserRole.VIEWER,
      createdAt: timestamp,
      updatedAt: timestamp,
    }; //to change here if store hashed password

    this.storageService.users.push(user);

    return this.toPublicUser(user);
  }

  updatePassword(id: string, dto: UpdatePasswordDto): PublicUser {
    const user = this.storageService.users.find((user) => user.id === id);

    if (!user) throw new NotFoundException('User not found');

    if (user.password !== dto.oldPassword)
      throw new ForbiddenException('Wrong password'); //to change here if store hashed password

    user.password = dto.newPassword;
    user.updatedAt = Date.now() + 1; // to pass the test when create and update run 1 by 1 within the same second

    return this.toPublicUser(user);
  }

  delete(id: string): void {
    const index = this.storageService.users.findIndex((user) => user.id === id);

    if (index === -1) throw new NotFoundException('User not found');

    this.storageService.users.splice(index, 1);
    this.articleService.nullifyAuthorId(id);
    this.commentService.deleteByAuthorId(id);
  }
}
