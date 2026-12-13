import type { MediaValue } from "@/components/admin/media/media-picker";
import type { serviceIconLabel } from "@/lib/labels";

export type ServiceIcon = keyof typeof serviceIconLabel;
export type ServiceCta = "booking" | "courses";

export type ServiceFormValues = {
  id?: number;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  image: MediaValue;
  icon: ServiceIcon;
  features: string[];
  duration: string;
  inPerson: boolean;
  online: boolean;
  ctaTarget: ServiceCta;
  sortOrder: number;
  isActive: boolean;
};

export type ServiceInput = Omit<ServiceFormValues, "image"> & { imageId: number | null; slugAuto: boolean };

export type ServiceRow = {
  id: number;
  title: string;
  slug: string;
  imageUrl: string | null;
  icon: ServiceIcon;
  inPerson: boolean;
  online: boolean;
  sortOrder: number;
  isActive: boolean;
  updatedAt: string;
};
