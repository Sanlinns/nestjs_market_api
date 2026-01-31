// // src/auth/strategies/jwt.strategy.ts
// import { Injectable } from '@nestjs/common';
// import { PassportStrategy } from '@nestjs/passport';
// import { ExtractJwt, Strategy } from 'passport-jwt';
// import type { Request } from 'express';
// import { ConfigService } from '@nestjs/config';

// function cookieExtractor(req: Request) {
//   return req?.cookies?.access_token || null;
// }

// @Injectable()
// export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
//   constructor(private readonly cfg: ConfigService) {
//     const secret =
//       cfg.get<string>('JWT_ACCESS_SECRET') ||
//       cfg.get<string>('JWT_SECRET'); // fallback

//     if (!secret) {
//       // ✅ clearer message + which keys were checked
//       throw new Error('JWT secret not found: set JWT_ACCESS_SECRET or JWT_SECRET in .env');
//     }

//     super({
//       jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
//       ignoreExpiration: false,
//       secretOrKey: secret,
//       issuer: 'supermarket-api',
//       audience: 'supermarket-web',
//     });
//   }

//   async validate(payload: any) {
//     return {
//       id: payload.sub,
//       username: payload.username,
//       role: payload.role,
//       image: payload.image ?? null,
//       avatarVersion: payload.avatarVersion ?? 1,
//     };
//   }
// }








// src/auth/strategies/jwt.strategy.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { Request } from 'express';
import { ConfigService } from '@nestjs/config';

// re-usable cookie extractor factory
const fromCookie = (name: string) =>
  (req: Request) => (req?.cookies ? req.cookies[name] ?? null : null);

// keep your original for backwards compat if you like
const legacyCookieExtractor = (req: Request) =>
  req?.cookies?.access_token || null;

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(private readonly cfg: ConfigService) {
    const secret =
      cfg.get<string>('JWT_ACCESS_SECRET') ||
      cfg.get<string>('JWT_SECRET'); // fallback

    if (!secret) {
      throw new Error(
        'JWT secret not found: set JWT_ACCESS_SECRET or JWT_SECRET in .env',
      );
    }

    const issuer = cfg.get<string>('JWT_ISSUER') ?? 'supermarket-api';
    const audience = cfg.get<string>('JWT_AUDIENCE') ?? 'supermarket-web';

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // ✅ check both cookie names your app may set
        fromCookie('access_token'),
        fromCookie('auth_token'),
        // legacy function (same as access_token)
        legacyCookieExtractor,
        // ✅ allow Authorization: Bearer <token> (useful for Insomnia/Postman)
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: secret,
      issuer,
      audience,
    });
  }

  async validate(payload: any) {
    // tiny sanity check helps avoid “logged out loop” when payload is malformed
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid token payload');
    }

    return {
      id: typeof payload.sub === 'string' ? Number(payload.sub) || payload.sub : payload.sub,
      username: payload.username,
      role: payload.role,
      image: payload.image ?? null,
      avatarVersion: payload.avatarVersion ?? 1,
    };
  }
}
