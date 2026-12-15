export interface User {
  id: string; // uuid
  username: string;
  email: string;
  role: string;
  avatarURL?: string;
}

export interface UserProfile extends User {
  firstname?: string;
  lastname?: string;
  bio?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface UserFormData {
  id: string;
  username: string;
  email: string;
  role: string;
  password?: string;
  firstname: string;
  lastname: string;
  bio: string;
}
