import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './modules/auth.module';
import { AdminModule } from './modules/admin.module';
import { PublicModule } from './modules/public.module';
import { SeedService } from './modules/seed.service';
import { User } from './entities/user.entity';
import { Motor } from './entities/motor.entity';
import { Sheave } from './entities/sheave.entity';
import { Rope } from './entities/rope.entity';
import { Liner } from './entities/liner.entity';
import { Switch } from './entities/switch.entity';
import { Drive } from './entities/drive.entity';
import { Inquiry } from './entities/inquiry.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'elevator_inquiry.db',
      entities: [User, Motor, Sheave, Rope, Liner, Switch, Drive, Inquiry],
      synchronize: true, // Only for development
    }),
    TypeOrmModule.forFeature([User, Motor, Sheave, Rope, Liner, Switch, Drive, Inquiry]),
    AuthModule,
    AdminModule,
    PublicModule,
  ],
  controllers: [AppController],
  providers: [AppService, SeedService],
})
export class AppModule {}
