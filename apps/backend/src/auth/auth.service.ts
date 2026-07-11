import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";

import { UserRepository } from "../users/repositories/user.repository";
import { UserProfile } from "../users/interfaces/user-profile.interface";
import { UserRecord } from "../users/interfaces/user-record.interface";
import { AppConfigService } from "../config/app-config.service";
import { SignInDto } from "./dto/sign-in.dto";
import { SignUpDto } from "./dto/sign-up.dto";
import { AuthResult } from "./interfaces/auth-result.interface";
import { JwtPayload } from "./interfaces/jwt-payload.interface";

@Injectable()
export class AuthService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly jwtService: JwtService,
    private readonly appConfig: AppConfigService,
  ) {}

  async signUp(payload: SignUpDto): Promise<AuthResult> {
    const existing = await this.userRepository.findByEmail(payload.email);
    if (existing) {
      throw new ConflictException("An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(
      payload.password,
      this.appConfig.bcryptSaltRounds,
    );
    const created = await this.userRepository.create({
      email: payload.email,
      name: payload.name,
      password: passwordHash,
    });

    const user = this.toUserProfile(created);
    return { user, token: this.issueToken(user) };
  }

  async signIn(payload: SignInDto): Promise<AuthResult> {
    const existing = await this.userRepository.findByEmailWithPassword(
      payload.email,
    );
    if (!existing) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const passwordMatches = await bcrypt.compare(
      payload.password,
      existing.password,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException("Invalid email or password");
    }

    const user = this.toUserProfile(existing);
    return { user, token: this.issueToken(user) };
  }

  private issueToken(user: UserProfile): string {
    const jwtPayload: JwtPayload = { sub: user.id, email: user.email };
    return this.jwtService.sign(jwtPayload);
  }

  private toUserProfile(user: UserRecord): UserProfile {
    return {
      id: String(user._id),
      email: user.email,
      name: user.name,
    };
  }
}
