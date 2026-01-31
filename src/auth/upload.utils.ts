import { extname } from 'path';
import { BadRequestException } from '@nestjs/common';

export function imageFileFilter(_req: any, file: Express.Multer.File, cb: Function) {
  if (!file.mimetype.match(/^image\/(png|jpeg|jpg|webp|gif)$/)) {
    return cb(new BadRequestException('Only image files are allowed'), false);
  }
  cb(null, true);
}

export function uniqueFilename(_req: any, file: Express.Multer.File, cb: Function) {
  const name = file.originalname.replace(/\s+/g, '_').replace(/[^\w.-]/g, '');
  const fileExtName = extname(name).toLowerCase();
  const base = name.replace(fileExtName, '');
  cb(null, `${base}_${Date.now()}${fileExtName}`);
}
