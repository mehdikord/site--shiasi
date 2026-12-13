import type { MediaValue } from "@/components/admin/media/media-picker";

export type TestimonialRow = {
  id: number;
  name: string;
  role: string | null;
  avatar: MediaValue;
  content: string;
  rating: number;
  sortOrder: number;
  isActive: boolean;
  updatedAt: string;
};

export type TestimonialInput = {
  id?: number;
  name: string;
  role: string;
  avatarId: number | null;
  content: string;
  rating: number;
  sortOrder: number;
  isActive: boolean;
};
