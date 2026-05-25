export interface Staff {
  id: string;
  fullName: string;
  phone: string;
  gender: "male" | "female" | "other" | null;
  position: string | null;
  avatarUrl: string | null;
  createdAt: string;
  user: {
    id: string;
    email: string;
    isActive: boolean;
    role: { id: number; name: string };
  } | null;
}
