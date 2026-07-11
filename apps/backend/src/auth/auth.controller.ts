import { Body, Controller, Get, HttpCode, HttpStatus, Post, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Response } from 'express';

import { CONTROLLERS } from '../common/routes';
import { AppConfigService } from '../config/app-config.service';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { SignInDto } from './dto/sign-in.dto';
import { SignUpDto } from './dto/sign-up.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { UserProfile } from '../users/interfaces/user-profile.interface';

@ApiTags(CONTROLLERS.AUTH.tags)
@Controller({ path: CONTROLLERS.AUTH.base })
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly appConfig: AppConfigService,
  ) {}

  @Post(CONTROLLERS.AUTH.endpoints.signUp)
  @ApiOperation({ summary: 'Create a new account' })
  async signUp(@Body() body: SignUpDto, @Res({ passthrough: true }) res: Response) {
    const { user, token } = await this.authService.signUp(body);
    this.setAuthCookie(res, token);
    return { user };
  }

  @Post(CONTROLLERS.AUTH.endpoints.signIn)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign in with email and password' })
  async signIn(@Body() body: SignInDto, @Res({ passthrough: true }) res: Response) {
    const { user, token } = await this.authService.signIn(body);
    this.setAuthCookie(res, token);
    return { user };
  }

  @Post(CONTROLLERS.AUTH.endpoints.logout)
  @HttpCode(HttpStatus.OK)
  @SkipThrottle({ auth: true })
  @ApiOperation({ summary: 'Clear the session cookie' })
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(this.appConfig.authCookieName);
    return { success: true };
  }

  @Get(CONTROLLERS.AUTH.endpoints.me)
  @UseGuards(JwtAuthGuard)
  @SkipThrottle({ auth: true })
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the current authenticated user (protected)' })
  @ApiOkResponse({ description: 'Current user profile' })
  me(@CurrentUser() user: UserProfile) {
    return user;
  }

  private setAuthCookie(res: Response, token: string) {
    res.cookie(this.appConfig.authCookieName, token, {
      httpOnly: true,
      secure: this.appConfig.isProduction,
      sameSite: this.appConfig.cookieSameSite,
      maxAge: this.appConfig.jwtExpiresInMs,
      path: '/',
    });
  }
}
