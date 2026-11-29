"use client";

import {
  ArrowUpRight,
  Circle,
  Hand,
  MousePointer2,
  Pencil,
  Redo2,
  Square,
  Trash2,
  Type,
  Undo2,
  type LucideIcon,
} from "lucide-react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useStrings } from "@/lib/i18n";
import { TOOLS, type Tool } from "@/lib/tools";
import { useEditorStore } from "@/store/editor-store";

/**
 * The floating vertical tool palette on the left of the canvas, as in the
 * client's mockup.
 */

/** Which icon goes with which tool. The list itself lives in lib/tools.ts. */
const TOOL_ICONS: Record<Tool, LucideIcon> = {
  select: MousePointer2,
  pan: Hand,
  circle: Circle,
  rect: Square,
  arrow: ArrowUpRight,
  freehand: Pencil,
  text: Type,
};

export function ToolRail() {
  const t = useStrings();
  const tool = useEditorStore((s) => s.tool);
  const setTool = useEditorStore((s) => s.setTool);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const canUndo = useEditorStore((s) => s.past.length > 0);
  const canRedo = useEditorStore((s) => s.future.length > 0);
  const selectedId = useEditorStore((s) => s.selectedId);
  const deleteAnnotation = useEditorStore((s) => s.deleteAnnotation);

  return (
    <div className="absolute top-4 left-4 z-10 flex flex-col items-center gap-1 rounded-2xl border border-border/70 bg-white/95 p-1.5 shadow-sm backdrop-blur">
      {TOOLS.map((entry) => (
        <RailButton
          key={entry.id}
          label={`${entry.label} (${entry.shortcut})`}
          icon={TOOL_ICONS[entry.id]}
          active={tool === entry.id}
          onClick={() => setTool(entry.id)}
        />
      ))}

      <div className="bg-border my-1 h-px w-6" />

      <RailButton
        label={`${t.tools.undo} (Ctrl+Z)`}
        icon={Undo2}
        disabled={!canUndo}
        onClick={undo}
      />
      <RailButton
        label={`${t.tools.redo} (Ctrl+Shift+Z)`}
        icon={Redo2}
        disabled={!canRedo}
        onClick={redo}
      />
      <RailButton
        label={`${t.tools.deleteSelected} (Del)`}
        icon={Trash2}
        disabled={!selectedId}
        destructive
        onClick={() => selectedId && deleteAnnotation(selectedId)}
      />
    </div>
  );
}

function RailButton({
  label,
  icon: Icon,
  active,
  disabled,
  destructive,
  onClick,
}: {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  disabled?: boolean;
  destructive?: boolean;
  onClick: () => void;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={active}
          disabled={disabled}
          onClick={onClick}
          className={cn(
            "flex size-9 items-center justify-center rounded-xl transition",
            "text-muted-foreground hover:bg-muted hover:text-foreground",
            active &&
              "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
            destructive && !disabled && "hover:bg-destructive/10 hover:text-destructive",
            disabled && "cursor-not-allowed opacity-35 hover:bg-transparent",
          )}
        >
          <Icon className="size-4.5" strokeWidth={1.9} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

