"use client";

import Link from "next/link";
import { Film, MoreVertical, Scissors } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { editorPath } from "@/lib/routes";
import { strings } from "@/lib/strings";
import type { Doc } from "@/lib/types";

export function DocumentCard({
  doc,
  annotationCount,
  onRename,
  onEditTags,
  onDelete,
}: {
  doc: Doc;
  annotationCount: number;
  onRename: () => void;
  onEditTags: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="group border-border bg-card hover:border-primary/50 relative overflow-hidden rounded-xl border transition hover:shadow-sm">
      <Link href={editorPath(doc.id)} className="block">
        <div className="bg-muted relative aspect-4/3 overflow-hidden">
          {doc.thumbnail ? (
            // A stored data URL, not a remote image: next/image would only
            // get in the way here.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={doc.thumbnail}
              alt=""
              className="size-full object-cover"
            />
          ) : null}

          {doc.type === "video" && (
            <span className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 text-[11px] font-medium text-white">
              <Film className="size-3" />
              {strings.library.video}
            </span>
          )}
          {doc.sourceVideoId && (
            <span
              className="absolute top-2 left-2 flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 text-[11px] font-medium text-white"
              title={strings.library.extractedFrom}
            >
              <Scissors className="size-3" />
              {strings.library.extractedFrom}
            </span>
          )}

          {annotationCount > 0 && (
            <span className="bg-primary text-primary-foreground absolute right-2 bottom-2 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums">
              {annotationCount}
            </span>
          )}
        </div>

        <div className="px-3 py-2.5">
          <p className="truncate text-sm font-medium" title={doc.name}>
            {doc.name}
          </p>
          <p className="text-muted-foreground mt-0.5 text-xs tabular-nums">
            {doc.width} &times; {doc.height}
            {" · "}
            {strings.library.annotationCount(annotationCount)}
          </p>
          {doc.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {doc.tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="text-[11px]">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={doc.name}
            className="absolute top-2 right-2 flex size-7 items-center justify-center rounded-md bg-white/85 opacity-0 shadow-sm backdrop-blur transition group-hover:opacity-100 focus:opacity-100"
          >
            <MoreVertical className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={onRename}>
            {strings.library.rename}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={onEditTags}>
            {strings.library.editTags}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={onDelete}>
            {strings.library.delete}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}
