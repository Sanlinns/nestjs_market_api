import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentUser = createParamDecorator(
  (data: keyof any | undefined, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    // JwtStrategy က verify ပြီး req.user ထဲထည့်ပေးထားရမယ်
    // payload: { sub, username, role }
    const user = req.user;
    return data ? user?.[data] : user;
  },
);
