import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { SignupDto } from './dtos/signup.dto';
import { LoginDto } from './dtos/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const existingUser = await this.userModel.findOne({ email: dto.email });

    if (existingUser) throw new ConflictException('Email already in use');

    const hash = await bcrypt.hash(dto.password, 10);

    dto.password = hash;

    const data = new this.userModel(dto);

    const user = await data.save();

    const { access_token } = this.signToken(user.id, user.email);

    return { status: 'success', access_token, user };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({ email: dto.email });

    if (!user) throw new UnauthorizedException('Invalid credentials');

    const isMatch = await bcrypt.compare(dto.password, user.password);

    if (!isMatch) throw new UnauthorizedException('Invalid credentials');

    const { access_token } = this.signToken(user.id, user.email);

    return { status: 'success', access_token, user };
  }

  async updateUserArticles(payload: { count: number; userId: string }) {
    console.log({ payload });
    const { userId, count } = payload;

    const test = await this.userModel.findById(userId);

    console.log({ test });

    const user = await this.userModel.findByIdAndUpdate(userId, {
      articleCount: count,
    });

    console.log({ user });
  }

  async getUsersByIds(ids: string[]) {
    const promises = ids.map((id) => this.userModel.findById(id));

    return await Promise.all(promises);
  }

  private signToken(id: string, email: string) {
    const payload = { id, email };
    return {
      access_token: this.jwtService.sign(payload),
    };
  }
}
