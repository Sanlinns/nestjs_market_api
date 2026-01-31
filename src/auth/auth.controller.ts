

import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { imageFileFilter, uniqueFilename } from './upload.utils';
import type { Request, Response, CookieOptions } from 'express';
import * as jwt from 'jsonwebtoken';
import { Role } from '../roles/role.enum';

const isProd = process.env.NODE_ENV === 'production';
const baseCookie: CookieOptions = {
  httpOnly: true,
  sameSite: isProd ? 'lax' : 'none', // ✅ dev uses 'none' for cross-origin
  secure: isProd,                             // ✅ true only in https
  path: '/',
};

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) { }

  /* ----------------------------- REGISTER ----------------------------- */
  @Post('register')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/users',
        filename: uniqueFilename,
      }),
      fileFilter: imageFileFilter,
      limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
    }),
  )
  async register(
    @Body() dto: RegisterDto,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Res({ passthrough: true }) res: Response,
  ) {
    const avatarPath = file ? `/uploads/users/${file.filename}` : undefined;

    // Create user & issue tokens
    // const created = await this.auth.register(dto.username, dto.password, dto.role ?? Role.CASHIER, avatarPath);
    const created = await this.auth.register(
      dto.username,
      dto.password,
      dto.role ?? Role.CASHIER,
      avatarPath,
      
    );


    const createdUser = (created as any).user ?? created;
    const { access_token, refresh_token } = await this.auth.issueTokens(createdUser);

    setAuthCookies(res, access_token, refresh_token);
    return { ok: true, user: createdUser, access_token, refresh_token };
  }

  /* ------------------------------ LOGIN ------------------------------- */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const user = await this.auth.validateUser(dto.username, dto.password);
    const { access_token, refresh_token, user: u } = await this.auth.issueTokens(user);

    setAuthCookies(res, access_token, refresh_token);
    return { ok: true, user: u, access_token, refresh_token };
  }

  /* ----------------------------- REFRESH ------------------------------ */
  @Post('refresh')
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = req.cookies?.refresh_token;
    if (!token) throw new BadRequestException('No refresh token');

    let decoded: any;
    try {
      decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET!, {
        issuer: 'supermarket-api',
        audience: 'supermarket-web',
      });
    } catch {
      throw new BadRequestException('Invalid refresh token');
    }

    const user = await this.auth.findById(decoded.sub);
    if (!user) throw new BadRequestException('User not found');

    const { access_token, refresh_token } = await this.auth.issueTokens(user);
    setAuthCookies(res, access_token, refresh_token);
    return { ok: true };
  }

  /* ------------------------------ LOGOUT ------------------------------ */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie('access_token', baseCookie);
    res.clearCookie('refresh_token', baseCookie);
    return { ok: true };
  }

  /* ------------------------------- ME -------------------------------- */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@Req() req: Request) {
    const payload: any = (req as any).user;
    return {
      ok: true,
      user: {
        id: payload.id ?? payload.sub,
        username: payload.username,
        role: payload.role,
        avatarUrl: payload.image ?? null,
      },
    };
  }

  /* ----------------------------- ALL USERS ---------------------------- */
  @Get('users')
  async allUsers() {
    return this.auth.findAllUsers();
  }
}

/* ---------------------- Cookie Helper Function ---------------------- */
function setAuthCookies(res: Response, access: string, refresh: string) {
  res.cookie('access_token', access, {
    ...baseCookie,
    maxAge: toMs(process.env.JWT_ACCESS_TTL || '15m'),
  });
  res.cookie('refresh_token', refresh, {
    ...baseCookie,
    maxAge: toMs(process.env.JWT_REFRESH_TTL || '7d'),
  });
}

function toMs(expr: string): number {
  const m = /^(\d+)([smhd])?$/.exec(String(expr).trim());
  if (!m) return 0;
  const n = Number(m[1]);
  const u = m[2] || 's';
  const mult = u === 's' ? 1000 : u === 'm' ? 60000 : u === 'h' ? 3600000 : 86400000;
  return n * mult;
}
