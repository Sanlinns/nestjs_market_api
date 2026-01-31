import { BadRequestException } from '@nestjs/common';
import { extname } from 'path';

/* -------------- ALLOW ONLY IMAGES -------------- */
export function productImageFilter(req: any, file: Express.Multer.File, cb: any) {
  if (!file.mimetype.match(/^image\/(jpeg|png|jpg|webp|gif)$/)) {
    return cb(new BadRequestException('Only image files are allowed!'), false);
  }
  cb(null, true);
}

/* -------------- GENERATE UNIQUE FILENAME -------------- */
export function uniqueProductFilename(req: any, file: Express.Multer.File, cb: any) {
  const name = file.originalname.split('.')[0];
  const ext = extname(file.originalname);
  const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);

  cb(null, `${name}-${unique}${ext}`);
}
