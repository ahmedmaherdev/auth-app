import { UserProfile } from '../../users/interfaces/user-profile.interface';

export interface AuthResult {
  user: UserProfile;
  token: string;
}
