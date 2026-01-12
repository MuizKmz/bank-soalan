// src/app.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: 'UP',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    };
  }

  getApiInfo() {
    return {
      name: 'Bank Soalan & JSU Management System API',
      version: '1.0.0',
      description:
        'A comprehensive platform for managing examination items and JSU standards for Malaysian TVET institutions',
      endpoints: {
        auth: '/auth',
        moduls: '/moduls',
        health: '/health',
      },
    };
  }
}
