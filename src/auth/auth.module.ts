// src/auth/auth.module.ts
import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User } from './entities/user.entity';
import { JwtStrategy } from './strategies/jwt.strategy';
import type { SignOptions } from 'jsonwebtoken';

@Module({
  imports: [
    // AppModule မှာ ConfigModule.forRoot({ isGlobal: true }) လုပ်ထားပါ, မရှိလွှဲလင့် ဒီ import ကလည်း OK
    ConfigModule,
    TypeOrmModule.forFeature([User]),

    // ✅ Default JwtService for AuthService
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => {
        // --- secrets: JWT_SECRET → fallback JWT_ACCESS_SECRET ---
        const secret =
          cfg.get<string>('JWT_SECRET') ||
          cfg.get<string>('JWT_ACCESS_SECRET');
        if (!secret) {
          throw new Error('JWT_SECRET or JWT_ACCESS_SECRET is not set');
        }

        // --- ttl: JWT_EXPIRES → fallback JWT_ACCESS_TTL ---
        const raw = cfg.get<string>('JWT_EXPIRES') ?? cfg.get<string>('JWT_ACCESS_TTL') ?? '15m';
        const expiresIn: SignOptions['expiresIn'] =
          /^\d+$/.test(raw) ? (Number(raw) as SignOptions['expiresIn']) : (raw as SignOptions['expiresIn']);

        return {
          secret,
          signOptions: {
            expiresIn,
            issuer: 'supermarket-api',
            audience: 'supermarket-web',
          },
        };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [TypeOrmModule],
})
export class AuthModule implements OnModuleInit {
  constructor(private readonly auth: AuthService) {}
  async onModuleInit() {
    await this.auth.seedAdmin();
  }
}
