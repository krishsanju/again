import {
  Controller,
  Get,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProfileService } from './profile.service';
import { PublicProfileDto } from './dto/public-profile.dto';
import { Profile } from './profile.entity';

@UseGuards(JwtAuthGuard)
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profileService: ProfileService) {}

  private mapToPublicDto(profile: Profile): PublicProfileDto {
    return {
      user_id: profile.user_id,
      display_name: profile.display_name,
      bio: profile.bio,
      interests: profile.interests,
      work: profile.work,
      public_key: profile.public_key,
    };
  }

  @Get()
  async getAllProfiles(): Promise<PublicProfileDto[]> {
    const profiles = await this.profileService.findAll();
    return profiles.map(this.mapToPublicDto);
  }

  @Get(':userId')
  async getProfileByUserId(
    @Param('userId', new ParseUUIDPipe()) userId: string,
  ): Promise<PublicProfileDto> {
    const profile = await this.profileService.findProfileByUserId(userId);
    return this.mapToPublicDto(profile);
  }
}