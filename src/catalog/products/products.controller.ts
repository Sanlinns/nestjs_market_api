
// // src/catalog/products/products.controller.ts

// import {
//   Controller,
//   Get,
//   Post,
//   Body,
//   Query,
//   Param,
//   UseInterceptors,
//   UploadedFile,
// } from '@nestjs/common';

// import { ProductsService } from './products.service';
// import { CreateProductDto } from './dto/create-product.dto';

// // File Upload
// import { FileInterceptor } from '@nestjs/platform-express';
// import { diskStorage } from 'multer';
// import { productImageFilter, uniqueProductFilename } from './upload.utils';

// import { Roles } from '../../common/decorators/roles.decorator';
// import { Role } from '../../roles/role.enum';
// // import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
// // import { RolesGuard } from '../../common/guards/roles.guard';

// @Controller('products')
// // @UseGuards(JwtAuthGuard, RolesGuard)
// export class ProductsController {
//   constructor(private readonly service: ProductsService) {}

//   /* -------------------------------------------------------------------
//      CREATE PRODUCT (with optional Image Upload)
//   ------------------------------------------------------------------- */
//   @Post()
//   @Roles(Role.ADMIN)
//   @UseInterceptors(
//     FileInterceptor('image', {
//       storage: diskStorage({
//         destination: './uploads/products',
//         filename: uniqueProductFilename,
//       }),
//       fileFilter: productImageFilter,
//       limits: { fileSize: 3 * 1024 * 1024 },
//     }),
//   )
//   async create(
//     @Body() dto: CreateProductDto,
//     @UploadedFile() file?: Express.Multer.File,
//   ) {
//     const filePath = file ? `/uploads/products/${file.filename}` : undefined;

//     const finalDto: CreateProductDto = {
//       ...dto,
//       product_image: filePath ?? dto.product_image ?? undefined,
//     };

//     return this.service.create(finalDto);
//   }

//   @Get()
//   @Roles(Role.ADMIN, Role.CASHIER)
//   list(@Query('q') q?: string) {
//     return this.service.findAll(q);
//   }

//   @Get(':id')
//   @Roles(Role.ADMIN, Role.CASHIER)
//   get(@Param('id') id: string) {
//     return this.service.findOne(id);
//   }
// }




// src/catalog/products/products.controller.ts

import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Query,
  Param,
  UseInterceptors,
  UploadedFile,
  Req,
} from '@nestjs/common';

import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';

// File Upload
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { productImageFilter, uniqueProductFilename } from './upload.utils';

import { Roles } from '../../common/decorators/roles.decorator';
import { Role } from '../../roles/role.enum';
import { StockChangeDto } from './dto/stock-change.dto';
import { StockAdjustDto } from './dto/stock-adjust.dto';
// import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
// import { RolesGuard } from '../../common/guards/roles.guard';

@Controller('products')
// @UseGuards(JwtAuthGuard, RolesGuard)
export class ProductsController {
  constructor(private readonly service: ProductsService) { }

  /* -------------------------------------------------------------------
     CREATE PRODUCT (with optional Image Upload)
  ------------------------------------------------------------------- */
  @Post()
  @Roles(Role.ADMIN)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/products',
        filename: uniqueProductFilename,
      }),
      fileFilter: productImageFilter,
      limits: { fileSize: 3 * 1024 * 1024 },
    }),
  )
  async create(
    @Body() dto: CreateProductDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const filePath = file ? `/uploads/products/${file.filename}` : undefined;

    const finalDto: CreateProductDto = {
      ...dto,
      product_image: filePath ?? dto.product_image ?? undefined,
    };

    return this.service.create(finalDto);
  }

  /* -------------------------------------------------------------------
     LIST (optional search q)
  ------------------------------------------------------------------- */
  @Get()
  @Roles(Role.ADMIN, Role.CASHIER)
  list(@Query('q') q?: string) {
    return this.service.findAll(q);
  }

  /* -------------------------------------------------------------------
     GET ONE
  ------------------------------------------------------------------- */
  @Get(':id')
  @Roles(Role.ADMIN, Role.CASHIER)
  get(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  /* -------------------------------------------------------------------
     UPDATE (PATCH)  ✅
     - supports optional image upload too (field name: "image")
     - if no file is uploaded, keeps existing image unless dto.product_image provided
  ------------------------------------------------------------------- */
  @Patch(':id')
  @Roles(Role.ADMIN)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads/products',
        filename: uniqueProductFilename,
      }),
      fileFilter: productImageFilter,
      limits: { fileSize: 3 * 1024 * 1024 },
    }),
  )
  async update(
    @Param('id') id: string,
    @Body() dto: Partial<CreateProductDto>,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const filePath = file ? `/uploads/products/${file.filename}` : undefined;

    // ✅ If file uploaded => override product_image
    // ✅ If not uploaded => use dto.product_image if provided, otherwise keep existing
    const patch: Partial<CreateProductDto> = {
      ...dto,
      ...(filePath ? { product_image: filePath } : {}),
    };

    return this.service.update(id, patch);
  }

  /* -------------------------------------------------------------------
     DELETE ✅
  ------------------------------------------------------------------- */
  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }




  // ✅ GET /products/:id/movements (မင်းအရင်ထည့်ထားတာရှိပြီးသားဆို OK)
  @Get(':id/movements')
  @Roles(Role.ADMIN, Role.CASHIER)
  movements(@Param('id') id: string) {
    return this.service.listMovements(id);
  }

  // ✅ POST /products/:id/stock-in  (Purchase/Restock)
  @Post(':id/stock-in')
  @Roles(Role.ADMIN, Role.CASHIER)
  stockIn(
    @Param('id') id: string,
    @Body() dto: StockChangeDto,
    @Req() req: Request,
  ) {
    const userName =
      (req as any)?.user?.username ||
      (req as any)?.user?.name ||
      (req as any)?.user?.email ||
      null;

    return this.service.stockIn(id, dto.qty, dto.note, userName ?? undefined);
  }

  // ✅ POST /products/:id/stock-out (Sale)
  @Post(':id/stock-out')
  @Roles(Role.ADMIN, Role.CASHIER)
  stockOut(
    @Param('id') id: string,
    @Body() dto: StockChangeDto,
    @Req() req: Request,
  ) {
    const userName =
      (req as any)?.user?.username ||
      (req as any)?.user?.name ||
      (req as any)?.user?.email ||
      null;

    return this.service.stockOut(id, dto.qty, dto.note, userName ?? undefined);
  }

  // ✅ PATCH /products/:id/stock-adjust (Manual adjust)
  @Patch(':id/stock-adjust')
  @Roles(Role.ADMIN)
  stockAdjust(
    @Param('id') id: string,
    @Body() dto: StockAdjustDto,
    @Req() req: Request,
  ) {
    const userName =
      (req as any)?.user?.username ||
      (req as any)?.user?.name ||
      (req as any)?.user?.email ||
      null;

    return this.service.adjustStock(id, dto.qty, dto.note, userName ?? undefined);
  }
}
