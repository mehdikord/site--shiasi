import { Baby, Brain, GraduationCap, HeartHandshake, Armchair, UserRound, UsersRound, Video } from "lucide-react";
import type { ServiceIcon as ServiceIconName } from "@/lib/public-types";

const map = {
  brain: Brain,
  user: UserRound,
  heart: HeartHandshake,
  home: Armchair,
  video: Video,
  graduation: GraduationCap,
  users: UsersRound,
  baby: Baby,
} as const;

export function ServiceIcon({ name, className }: { name: ServiceIconName; className?: string }) {
  const Icon = map[name] ?? Brain;
  return <Icon className={className} strokeWidth={1.7} />;
}
