import { Controller, Get } from '@nestjs/common';

@Controller('health')
export class HealthController {
  @Get()
  check() {
    return {
      success: true,
      application: 'Smart Grocery Manager',
      status: 'Running',
      timestamp: new Date().toISOString()
    };
  }
}