import { Module } from '@nestjs/common';
import { SchedulerService } from './scheduler.service';
import { SocialModule } from '../social/social.module';

@Module({
    imports: [SocialModule],
    providers: [SchedulerService],
})
export class SchedulerModule { }
