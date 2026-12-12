import {
  ArrowLeftRight,
  Car,
  Copy,
  FileInput,
  FileOutput,
  Files,
  GraduationCap,
  Hash,
  IdCard,
  Image,
  ImageDown,
  Landmark,
  Minimize2,
  PenLine,
  RotateCw,
  Scaling,
  ScanLine,
  Scissors,
  SquarePen,
  Stamp,
  TrainFront,
  Trash2,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/lib/catalog";

const ICONS: Record<IconName, LucideIcon> = {
  user: UserRound,
  id: IdCard,
  car: Car,
  landmark: Landmark,
  graduation: GraduationCap,
  train: TrainFront,
  stamp: Stamp,
  image: Image,
  pen: PenLine,
  scan: ScanLine,
  edit: SquarePen,
  minimize: Minimize2,
  files: Files,
  scissors: Scissors,
  rotate: RotateCw,
  hash: Hash,
  trash: Trash2,
  copy: Copy,
  arrows: ArrowLeftRight,
  scaling: Scaling,
  fileOut: FileOutput,
  fileIn: FileInput,
  imageDown: ImageDown,
};

export function ToolIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden="true" />;
}
