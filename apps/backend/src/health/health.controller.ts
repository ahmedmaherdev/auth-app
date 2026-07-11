import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CONTROLLERS } from '../common/routes';

@ApiTags(CONTROLLERS.HEALTH.tags)
@Controller({ path: CONTROLLERS.HEALTH.base })
export class HealthController {
  @Get(CONTROLLERS.HEALTH.endpoints.check)
  @ApiOperation({ summary: 'Health check endpoint' })
  getRoot() {
    return { status: 'ok' };
  }
}
