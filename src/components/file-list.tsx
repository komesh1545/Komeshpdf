import { ChevronDown, ChevronUp, X } from "lucide-react";
import { Button } from "@/components/button";

export type ListedFile = { id: string; file: File };

export function FileList({
  files,
  onChange,
}: {
  files: ListedFile[];
  onChange: (files: ListedFile[]) => void;
}) {
  if (!files.length) return null;
  const move = (index: number, dir: -1 | 1) => {
    const next = files.slice();
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    const [item] = next.splice(index, 1);
    if (!item) return;
    next.splice(target, 0, item);
    onChange(next);
  };
  return (
    <ol className="space-y-2">
      {files.map((item, index) => (
        <li key={item.id} className="flex items-center gap-2 rounded-lg border border-line bg-surface px-2 py-1">
          <span className="w-6 text-center text-sm text-muted">{index + 1}</span>
          <span className="min-w-0 flex-1 truncate text-sm">{item.file.name}</span>
          <Button variant="ghost" size="icon" aria-label="Move up" onClick={() => move(index, -1)}>
            <ChevronUp className="size-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Move down" onClick={() => move(index, 1)}>
            <ChevronDown className="size-4" />
          </Button>
          <Button
            variant="danger"
            size="icon"
            aria-label={`Remove ${item.file.name}`}
            onClick={() => onChange(files.filter((file) => file.id !== item.id))}
          >
            <X className="size-4" />
          </Button>
        </li>
      ))}
    </ol>
  );
}
