// import { IsEnum, IsNotEmpty, MinLength, IsOptional } from 'class-validator';
// import { Role } from '../../roles/role.enum';

// export class RegisterDto {
//   @IsNotEmpty() username: string;
//   @MinLength(6) password: string;
//   @IsOptional() @IsEnum(Role) role?: Role;
// }

// export class LoginDto {
//   @IsNotEmpty() username: string;
//   @IsNotEmpty() password: string;
// }


import { IsEnum, IsNotEmpty, MinLength, IsOptional, IsEmail } from 'class-validator';
import { Role } from '../../roles/role.enum';

export class RegisterDto {
  @IsNotEmpty()
  username: string

  @MinLength(6)
  password: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}

export class LoginDto {
  @IsNotEmpty()
  username: string;

  @IsNotEmpty()
  password: string;
}
