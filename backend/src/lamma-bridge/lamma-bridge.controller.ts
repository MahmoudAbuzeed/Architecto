import { Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../common/guards/admin.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { LammaBridgeService, type LammaAdmin } from './lamma-bridge.service';

/**
 * Lets an Architecto admin act as a Lamma admin: Lamma's backend verifies this
 * token against Architecto's JWKS (`/api/auth/jwks`).
 */
@Controller('admin/lamma')
@UseGuards(AdminGuard)
export class LammaBridgeController {
  constructor(private readonly bridge: LammaBridgeService) {}

  @Post('token')
  @HttpCode(200)
  issueToken(@CurrentUser() admin: LammaAdmin) {
    return this.bridge.issueAdminToken(admin);
  }
}
