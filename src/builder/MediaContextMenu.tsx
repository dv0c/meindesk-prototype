"use client"

import * as Menu from "@radix-ui/react-context-menu"
import {
  ChevronRight,
  Scissors,
  ClipboardPaste,
  Link2,
  Copy,
  Crop,
  Folder,
  FolderInput,
  FolderOpen,
  FolderPlus,
  Pencil,
  Trash2,
  UploadCloud,
} from "lucide-react"
import { useRef, type ReactElement, type ReactNode, type RefObject } from "react"

const modifier =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl+"

type Props = {
  children: ReactElement
  dialog: RefObject<HTMLDialogElement | null>
  title: string
  disabled: boolean
  folders: string[]
  path?: string
  count?: number
  open?: () => void
  create?: () => void
  studio?: () => void
  replace?: () => void
  copyUrl?: () => void
  stage: (mode: "cut" | "copy") => void
  rename: () => void
  move: (destination: string | null) => void
  remove?: () => void
}

export function MediaContextMenu({
  children,
  dialog,
  title,
  disabled,
  folders,
  path,
  count = 1,
  open,
  create,
  studio,
  replace,
  copyUrl,
  stage,
  rename,
  move,
  remove,
}: Props) {
  const focusAction = useRef(false)
  const multi = count > 1
  const label = multi ? count + " selected" : title
  return (
    <Menu.Root
      modal={false}
      onOpenChange={(visible) => {
        if (visible) focusAction.current = false
      }}
    >
      <Menu.Trigger asChild disabled={disabled}>
        {children}
      </Menu.Trigger>
      <Menu.Portal container={dialog.current}>
        <Menu.Content
          className="mb-context"
          aria-label={label}
          onCloseAutoFocus={(event) => {
            if (focusAction.current) event.preventDefault()
          }}
          collisionPadding={10}
          onKeyDown={(e) => e.stopPropagation()}
        >
          <Menu.Label className="mb-context-title" title={label}>
            {label}
          </Menu.Label>
          {open && (
            <Menu.Item onSelect={open}>
              <FolderOpen />
              Open folder
            </Menu.Item>
          )}
          {create && (
            <Menu.Item
              onSelect={() => {
                focusAction.current = true
                create()
              }}
            >
              <FolderPlus />
              New subfolder
            </Menu.Item>
          )}
          {!multi && studio && (
            <Menu.Item
              onSelect={() => {
                focusAction.current = true
                studio()
              }}
            >
              <Crop />
              Image Studio
            </Menu.Item>
          )}
          {!multi && replace && (
            <Menu.Item onSelect={replace}>
              <UploadCloud />
              Replace from computer
            </Menu.Item>
          )}
          {!multi && (
            <Menu.Item
              onSelect={() => {
                focusAction.current = true
                rename()
              }}
            >
              <Pencil />
              Rename
            </Menu.Item>
          )}
          <Menu.Separator />
          <Menu.Item onSelect={() => stage("cut")}>
            <Scissors />
            Cut<kbd>{modifier}X</kbd>
          </Menu.Item>
          <Menu.Item onSelect={() => stage("copy")}>
            <Copy />
            Copy<kbd>{modifier}C</kbd>
          </Menu.Item>
          {!multi && copyUrl && (
            <Menu.Item onSelect={copyUrl}>
              <Link2 />
              Copy URL
            </Menu.Item>
          )}
          <Menu.Sub>
            <Menu.SubTrigger>
              <FolderInput />
              Move to
              <ChevronRight />
            </Menu.SubTrigger>
            <Menu.Portal container={dialog.current}>
              <Menu.SubContent
                className="mb-context"
                collisionPadding={10}
                onKeyDown={(e) => e.stopPropagation()}
              >
                <Menu.Item onSelect={() => move(null)}>
                  <Folder />
                  {path ? "Top level" : "Unfiled"}
                </Menu.Item>
                <Destinations folders={folders} path={path} move={move} />
              </Menu.SubContent>
            </Menu.Portal>
          </Menu.Sub>
          {remove && (
            <>
              <Menu.Separator />
              <Menu.Item className="mb-danger" onSelect={remove}>
                <Trash2 />
                {multi ? "Delete " + count + " files" : path ? "Delete folder" : "Delete"}
              </Menu.Item>
            </>
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}

function Destinations({ folders, path, move }: Pick<Props, "folders" | "path" | "move">) {
  return (
    <>
      {" "}
      {folders
        .filter((name) => !path || (name !== path && !name.startsWith(path + "/")))
        .map((name) => (
          <Menu.Item key={name} onSelect={() => move(name)}>
            <Folder />
            {name}
          </Menu.Item>
        ))}
    </>
  )
}

// Only empty space should invoke the library actions. Leave text fields,
// item menus and the details panel in charge of their own interactions.
export function MediaLibraryArea({
  dialog,
  disabled,
  children,
  create,
  upload,
  paste,
  folder,
}: Pick<Props, "dialog" | "disabled"> & {
  children: ReactNode
  create: () => void
  upload: () => void
  paste?: () => void
  folder?: string | null
}) {
  const creating = useRef(false)

  return (
    <Menu.Root
      modal={false}
      onOpenChange={(visible) => {
        if (visible) creating.current = false
      }}
    >
      <Menu.Trigger asChild disabled={disabled}>
        <div className="mb-explorer">{children}</div>
      </Menu.Trigger>
      <Menu.Portal container={dialog.current}>
        <Menu.Content
          aria-label="Library actions"
          className="mb-context"
          collisionPadding={10}
          onCloseAutoFocus={(event) => {
            if (creating.current) event.preventDefault()
          }}
        >
          <Menu.Label className="mb-context-title">{folder || "Media library"}</Menu.Label>
          <Menu.Item
            onSelect={() => {
              creating.current = true
              create()
            }}
          >
            <FolderPlus />
            New folder
          </Menu.Item>
          <Menu.Item disabled={!paste} onSelect={paste}>
            <ClipboardPaste />
            Paste<kbd>{modifier}V</kbd>
          </Menu.Item>
          <Menu.Item onSelect={upload}>
            <UploadCloud />
            Upload files
          </Menu.Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
