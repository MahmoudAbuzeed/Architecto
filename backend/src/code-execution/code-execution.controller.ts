import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { FeatureFlagGuard } from '../common/guards/feature-flag.guard';
import { RequireFeature } from '../common/decorators/require-feature.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { CodeExecutionService } from './code-execution.service';

@Controller('code')
@UseGuards(JwtAuthGuard, FeatureFlagGuard)
@RequireFeature('interview')
export class CodeExecutionController {
  constructor(private codeService: CodeExecutionService) {}

  @Get('languages')
  getLanguages() {
    return this.codeService.getSupportedLanguages();
  }

  @Post('run')
  runCode(
    @CurrentUser('id') userId: string,
    @Body()
    body: {
      questionId: string;
      code: string;
      language: string;
      sessionId?: string;
    },
  ) {
    return this.codeService.runCode(
      userId,
      body.questionId,
      body.code,
      body.language,
      body.sessionId,
    );
  }

  @Post('submit')
  submitCode(
    @CurrentUser('id') userId: string,
    @Body()
    body: {
      questionId: string;
      code: string;
      language: string;
      sessionId?: string;
    },
  ) {
    return this.codeService.submitCode(
      userId,
      body.questionId,
      body.code,
      body.language,
      body.sessionId,
    );
  }

  @Get('submissions')
  getSubmissions(
    @CurrentUser('id') userId: string,
    @Query('questionId') questionId: string,
    @Query('limit') limit?: string,
  ) {
    return this.codeService.getSubmissions(
      userId,
      questionId,
      limit ? parseInt(limit, 10) : 20,
    );
  }

  @Get('test-cases')
  getTestCases(@Query('questionId') questionId: string) {
    return this.codeService.getQuestionTestCases(questionId);
  }
}
