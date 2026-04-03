import { UserEntity } from '../entity/user.entity';

export type PublicUser = Omit<UserEntity, 'password'>;
