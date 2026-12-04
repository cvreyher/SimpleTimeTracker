import { Delete02Icon, MoreHorizontalIcon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";

import { Button } from "@/components/button/components/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/dropdown-menu/components/dropdown-menu";
import type { Project } from "@/lib/api";

import { ProjectDialog } from "./project-dialog";

type ProjectMenuProps = {
  project: Project;
  onEdit: (name: string, color: string) => Promise<void>;
  onDelete: () => void;
  size?: "icon-sm" | "icon-xs";
};

export function ProjectMenu({ project, onEdit, onDelete, size = "icon-sm" }: ProjectMenuProps) {
  const [editing, setEditing] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button aria-label={`Actions for ${project.name}`} size={size} variant="ghost-muted">
              <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={2} />
            </Button>
          }
        />
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setEditing(true)}>
            <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={2} />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onDelete} variant="destructive">
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ProjectDialog
        initialColor={project.color}
        initialName={project.name}
        onOpenChange={setEditing}
        onSubmit={onEdit}
        open={editing}
        submitLabel="Save"
        title="Edit project"
      />
    </>
  );
}
