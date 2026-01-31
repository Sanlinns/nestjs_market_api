
// import { NestFactory } from '@nestjs/core';
// import { AppModule } from './app.module';
// import { ValidationPipe } from '@nestjs/common';
// import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
// import { join } from 'path';
// import * as fs from 'fs';
// import * as express from 'express';
// import cookieParser from 'cookie-parser';

// /**
//  * Dynamically build CORS allowlist:
//  * - localhost
//  * - 127.0.0.1
//  * - LAN IPs (192.x / 10.x / 172.x)
//  * - .env FRONTEND_URLS
//  */
// function buildCorsOriginChecker() {
//   const fromEnv = (process.env.FRONTEND_URLS || '')
//     .split(',')
//     .map((s) => s.trim())
//     .filter(Boolean);

//   const allowRegexes = [
//     /^https?:\/\/localhost(:\d+)?$/i,
//     /^https?:\/\/127\.0\.0\.1(:\d+)?$/i,
//     /^https?:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$/i,
//     /^https?:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?$/i,
//     /^https?:\/\/172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}(:\d+)?$/i,
//   ];

//   return (origin: string | undefined, cb: (err: Error | null, allow?: boolean) => void) => {
//     if (!origin) return cb(null, true); // CLI tools (curl/Postman)
//     if (fromEnv.includes(origin) || allowRegexes.some((r) => r.test(origin))) {
//       return cb(null, true);
//     }
//     console.warn(`❌ CORS blocked: ${origin}`);
//     return cb(new Error(`CORS blocked: ${origin}`));
//   };
// }

// async function bootstrap() {
//   const app = await NestFactory.create(AppModule);

//   // ✅ Behind proxy (nginx/vercel) — allow secure cookies to work
//   app.getHttpAdapter().getInstance().set('trust proxy', 1);

//   // ✅ Cookie parsing for JWT strategy
//   app.use(cookieParser());

//   // ✅ Ensure uploads folder exists
//   const uploadsRoot = join(process.cwd(), 'uploads');
//   // const uploadsDir = join(process.cwd(), 'uploads', 'users');
//   const userUploadsDir = join(uploadsRoot, 'users');
//   const productUploadsDir = join(uploadsRoot, 'products');
//   fs.mkdirSync(userUploadsDir, { recursive: true });
//   fs.mkdirSync(productUploadsDir, { recursive: true });

//   // ✅ Serve static uploads
//   // app.use('/uploads', express.static(join(process.cwd(), 'uploads')));
//   app.use('/uploads', express.static(uploadsRoot));

//   // ✅ Global prefix (/api/...)
//   app.setGlobalPrefix('api');

//   // ✅ CORS setup (allow localhost + LAN + FRONTEND_URLS)
//   app.enableCors({
//     origin: buildCorsOriginChecker(),
//     credentials: true, // 👈 must be true for cookies to flow
//     methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
//     allowedHeaders: ['Content-Type', 'Authorization'],
//   });

//   // ✅ Global validation
//   app.useGlobalPipes(
//     new ValidationPipe({
//       whitelist: true,
//       transform: true,
//     }),
//   );

//   // ✅ Swagger setup — includes both Bearer & Cookie Auth
//   const config = new DocumentBuilder()
//     .setTitle('Supermarket POS API')
//     .setDescription('POS endpoints for products, inventory, sales, and authentication.')
//     .setVersion('1.0')
//     .addBearerAuth() // Bearer token auth (for Insomnia/Postman)
//     .addCookieAuth('access_token') // Cookie-based JWT auth
//     .build();
//   const doc = SwaggerModule.createDocument(app, config);
//   SwaggerModule.setup('docs', app, doc);

//   // ✅ Start server (LAN accessible)
//   const port = Number(process.env.PORT) || 4000;
//   await app.listen(port, '0.0.0.0');

//   console.log('✅ API ready at:');
//   console.log(`   ➜ http://localhost:${port}/api`);
//   console.log(`   ➜ Swagger Docs: http://localhost:${port}/docs`);
//   console.log(`   ➜ CORS origins allowed from: ${process.env.FRONTEND_URLS || 'localhost + LAN IPs'}`);
// }

// bootstrap();





import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { join } from 'path';
import * as fs from 'fs';
import * as express from 'express';
import cookieParser from 'cookie-parser';

/**
 * Dynamically build CORS allowlist:
 * - localhost
 * - 127.0.0.1
 * - LAN IPs (192.x / 10.x / 172.x)
 * - .env FRONTEND_URLS
 */
function buildCorsOriginChecker() {
  const fromEnv = (process.env.FRONTEND_URLS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const allowRegexes = [
    /^https?:\/\/localhost(:\d+)?$/i,
    /^https?:\/\/127\.0\.0\.1(:\d+)?$/i,
    /^https?:\/\/192\.168\.\d{1,3}\.\d{1,3}(:\d+)?$/i,
    /^https?:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}(:\d+)?$/i,
    /^https?:\/\/172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}(:\d+)?$/i,
  ];

  return (
    origin: string | undefined,
    cb: (err: Error | null, allow?: boolean) => void,
  ) => {
    if (!origin) return cb(null, true); // CLI tools (curl/Postman)
    if (fromEnv.includes(origin) || allowRegexes.some((r) => r.test(origin))) {
      return cb(null, true);
    }
    console.warn(`❌ CORS blocked: ${origin}`);
    return cb(new Error(`CORS blocked: ${origin}`));
  };
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ✅ Behind proxy (nginx/vercel) — allow secure cookies to work
  app.getHttpAdapter().getInstance().set('trust proxy', 1);

  // ✅ Cookie parsing for JWT strategy
  app.use(cookieParser());

  // ✅ Ensure uploads folder exists
  const uploadsRoot = join(process.cwd(), 'uploads');
  const userUploadsDir = join(uploadsRoot, 'users');
  const productUploadsDir = join(uploadsRoot, 'products');
  fs.mkdirSync(userUploadsDir, { recursive: true });
  fs.mkdirSync(productUploadsDir, { recursive: true });

  // ✅ Serve static uploads
  app.use('/uploads', express.static(uploadsRoot));

  // ✅ Global prefix (/api/...)
  app.setGlobalPrefix('api');

  // ✅ CORS setup (allow localhost + LAN + FRONTEND_URLS)
  app.enableCors({
    origin: buildCorsOriginChecker(),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // ✅ Global validation (UPDATED)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,

      // 🔥 IMPORTANT: multipart/form-data က string number တွေကို number အဖြစ် auto convert
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // ✅ Swagger setup — includes both Bearer & Cookie Auth
  const config = new DocumentBuilder()
    .setTitle('Supermarket POS API')
    .setDescription('POS endpoints for products, inventory, sales, and authentication.')
    .setVersion('1.0')
    .addBearerAuth()
    .addCookieAuth('access_token')
    .build();
  const doc = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, doc);

  // ✅ Start server (LAN accessible)
  const port = Number(process.env.PORT) || 4000;
  await app.listen(port, '0.0.0.0');

  console.log('✅ API ready at:');
  console.log(`   ➜ http://localhost:${port}/api`);
  console.log(`   ➜ Swagger Docs: http://localhost:${port}/docs`);
  console.log(
    `   ➜ CORS origins allowed from: ${
      process.env.FRONTEND_URLS || 'localhost + LAN IPs'
    }`,
  );
}

bootstrap();
