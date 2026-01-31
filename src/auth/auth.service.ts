import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';
import * as crypto from 'crypto';

import { User } from './entities/user.entity';
import { Role } from '../roles/role.enum';

type AccessPayload = {
  sub: number;
  username: string;
  role: Role | string;
  image?: string | null;
  avatarVersion?: number;
};

type RefreshPayload = {
  sub: number;
  jti: string;
};

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async seedAdmin() {
    const existing = await this.users.findOne({ where: { username: 'admin' } });
    if (existing) return;
    const u = this.users.create({
      username: 'admin',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: Role.ADMIN,
    });
    await this.users.save(u);
  }

  // helpers
  async findById(id: string) {
    return this.users.findOne({ where: { id } });
  }

  async findAllUsers() {
    return this.users.find({
      select: ['id', 'username', 'role', 'avatarPath'],
      order: { id: 'ASC' },
    });
  }

  async validateUser(username: string, password: string) {
    const user = await this.users.findOne({ where: { username } });
    if (!user) throw new UnauthorizedException();
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException();
    return user;
  }

  // register
  async register(
username: string, password: string, role: Role = Role.CASHIER, avatarPath?: string, email?: string,
  ) {
    const dup = await this.users.findOne({ where: { username } });
    if (dup) throw new BadRequestException('Username already exists');

    const passwordHash = await bcrypt.hash(password, 12);
    const user = this.users.create({ username, passwordHash, role, avatarPath });
    await this.users.save(user);
    return this.issueTokens(user);
  }

  // tokens
  async signToken(user: User) {
    const payload: AccessPayload = {
      sub: Number(user.id), // ✅ ensure number
      username: user.username,
      role: user.role,
      image: user.avatarPath ?? null,
      avatarVersion: (user as any).avatarVersion ?? 1,
    };
    const opts: JwtSignOptions = {
      issuer: 'supermarket-api',
      audience: 'supermarket-web',
    };
    const access_token = await this.jwt.signAsync(payload, opts);
    return { access_token, role: user.role, username: user.username };
  }

  async issueTokens(user: User) {
    // access
    const accessPayload: AccessPayload = {
      sub: Number(user.id), // ✅ ensure number
      username: user.username,
      role: user.role,
      image: user.avatarPath ?? null,
      avatarVersion: (user as any).avatarVersion ?? 1,
    };
    const accessOpts: JwtSignOptions = {
      issuer: 'supermarket-api',
      audience: 'supermarket-web',
      // expiresIn is inherited from JwtModule.registerAsync()
    };
    const access_token = await this.jwt.signAsync(accessPayload, accessOpts);

    // refresh
    const refreshSecret =
      process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET;
    if (!refreshSecret) {
      throw new Error('JWT_REFRESH_SECRET or JWT_SECRET is not set');
    }
    const refreshTtl = process.env.JWT_REFRESH_TTL || '7d';
    const jti = crypto.randomUUID();

    const refreshPayload: RefreshPayload = {
      sub: Number(user.id), // ✅ ensure number
      jti,
    };
    const refreshOpts: JwtSignOptions = {
      secret: refreshSecret,
      // cast to any to satisfy JwtSignOptions typing when using env strings like "7d"
      expiresIn: refreshTtl as unknown as any,
      issuer: 'supermarket-api',
      audience: 'supermarket-web',
    };
    const refresh_token = await this.jwt.signAsync(refreshPayload, refreshOpts);

    return {
      access_token,
      refresh_token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        avatarUrl: user.avatarPath
          ? `/uploads/users/${user.avatarPath.split('/').pop()}`
          : null,
      },
    };
  }
}
