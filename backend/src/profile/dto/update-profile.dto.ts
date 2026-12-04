import { IsString, IsOptional, IsArray, ArrayNotEmpty } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  display_name?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayNotEmpty()
  interests?: string[];

  @IsOptional()
  @IsString()
  work?: string;

  @IsOptional()
  @IsString()
  public_key?: string;
}