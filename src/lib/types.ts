export interface Experience {
  id: number;
  company_id?: number | null;
  company_name_text?: string | null;
  designation: string;
  employment_type?: string;
  start_date: string; // ISO string
  end_date?: string | null; // ISO string
  is_current: boolean;
  location?: string;
  description?: string;
}
export interface Education {
  id: number;
  level: string;
  institution: string;
  degree?: string;
  field_of_study?: string;
  start_year?: number;
  end_year?: number;
  grade?: string;
}
export interface Skill {
  id: number;
  name: string;
  skill_name?: string;
  proficiency?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  years_experience?: number;
  is_primary?: boolean;
}
export interface Resume {
  id: number;
  file_name: string;
  file_url: string;
  is_active: boolean;
  uploaded_at: string;
  file_size_bytes?: number;     // ✅ add karo
}
export interface Application {
  id: number;
  job_title: string;
  company_name: string;
  status: string;
  applied_at: string;
  // baaki fields jo backend se aate hain
}
export type ProfileSectionId = 'basic' | 'experience' | 'education' | 'skills' | 'resume' | 'preview';

export interface ProfileSection {
  id: ProfileSectionId;
  title: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: "COMPANY_ADMIN";
  company_id?: number;
  phone_number?: string;
  is_email_verified?: boolean;
}
export interface Experience {
  id: number;
  company_id?: number | null;
  company_name_text?: string | null;
  designation: string;
  employment_type?: string;
  start_date: string; // ISO string
  end_date?: string | null; // ISO string
  is_current: boolean;
  location?: string;
  description?: string;
}

export interface Education {
  id: number;
  level: string;
  institution: string;
  degree?: string;
  field_of_study?: string;
  start_year?: number;
  end_year?: number;
  grade?: string;
}

export interface Skill {
  id: number;
  name: string;
  skill_name?: string;
  proficiency?: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  years_experience?: number;
  is_primary?: boolean;
}

export interface Resume {
  id: number;
  file_name: string;
  file_url: string;
  is_active: boolean;
  uploaded_at: string;
  file_size_bytes?: number;     // ✅ add karo
}

export interface Application {
  id: number;
  job_title: string;
  company_name: string;
  status: string;
  applied_at: string;
  // baaki fields jo backend se aate hain
}
export type ProfileSectionId = 'basic' | 'experience' | 'education' | 'skills' | 'resume' | 'preview';

export interface ProfileSection {
  id: ProfileSectionId;
  title: string;
}
