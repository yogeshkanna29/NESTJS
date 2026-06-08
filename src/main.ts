import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Zoho Migration API')
    .setDescription('Zoho Creator to PostgreSQL Migration Service')
    .setVersion('1.0')
    .addTag('migration')
    .build();

  const documentFactory = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, documentFactory);
  await app.listen(3000);
  console.log('Swagger : http://localhost:3000/swagger');
}

void bootstrap();
