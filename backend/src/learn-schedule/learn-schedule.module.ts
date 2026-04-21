import { Module } from '@nestjs/common';
import { LearnScheduleService } from './learn-schedule.service';
import { LearnScheduleController } from './learn-schedule.controller';
import { LearnReminderCronService } from './learn-reminder-cron.service';
import { NotificationPrefsController } from './notification-prefs.controller';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [MailModule],
  controllers: [LearnScheduleController, NotificationPrefsController],
  providers: [LearnScheduleService, LearnReminderCronService],
  exports: [LearnScheduleService],
})
export class LearnScheduleModule {}
