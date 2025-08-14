import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0'
    };
  }

  getWelcome() {
    return {
      message: 'Welcome to Smart Error Dashboard API',
      version: '1.0.0',
      documentation: '/api/docs',
      features: [
        'Error logging and monitoring',
        'User authentication and authorization',
        'Session tracking',
        'Alert notifications',
        'Real-time dashboard',
        'Comprehensive analytics'
      ]
    };
  }
}
