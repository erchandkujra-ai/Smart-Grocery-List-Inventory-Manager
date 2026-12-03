import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { InventoryModule } from './inventory/inventory.module';
import { GroceryModule } from './grocery/grocery.module';
import { HouseholdsModule } from './households/households.module';
import { RecipesModule } from './recipes/recipes.module';
import { AuthModule } from './auth/auth.module';
import { HealthController } from './health.controller';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    HouseholdsModule,
    InventoryModule,
    GroceryModule,
    RecipesModule
  ],
  controllers: [HealthController]
})
export class AppModule {}