"use client"
import { identifyParts, configureTree } from "./shadcnRuntime"
import { readOptions, typedProps } from "./shadcnOptions"
import type { UIHandlers, UIBindings } from "./shadcnEvents"
import { Combobox } from "@/components/ui/combobox"
import React, { useState } from "react"
import { safeURL, type Dict } from "./model"
import { toast } from "sonner"
import { BarChart, Bar, XAxis } from "recharts"
import { Search } from "lucide-react"

import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog"
import {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
} from "@/components/ui/pagination"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover"
import { Progress } from "@/components/ui/progress"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { ChartContainer } from "@/components/ui/chart"
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card"
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import { Field, FieldLabel, FieldDescription } from "@/components/ui/field"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Label } from "@/components/ui/label"
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu"
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion"
import {
  Drawer,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer"
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty"
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip"
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert"
import { Switch } from "@/components/ui/switch"
import { Calendar } from "@/components/ui/calendar"
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
} from "@/components/ui/command"
import { Item, ItemContent, ItemTitle, ItemDescription } from "@/components/ui/item"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import {
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
} from "@/components/ui/menubar"
import { Kbd } from "@/components/ui/kbd"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar"
import { Table, TableBody, TableRow, TableCell } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Toggle } from "@/components/ui/toggle"
import { Checkbox } from "@/components/ui/checkbox"
import { Spinner } from "@/components/ui/spinner"
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
} from "@/components/ui/context-menu"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from "@/components/ui/carousel"
import { Slot } from "@radix-ui/react-slot"

type Settings = {
  p: Dict
  design?: boolean
  layerId?: string
  handlers?: UIHandlers
  bindings?: UIBindings
  panels?: { id: string; name: string; content: React.ReactNode }[]
  body?: React.ReactNode
  external?: React.ReactElement
}
// Radix supplies its event handlers, ARIA and anchor ref through asChild.
// Compose them onto the existing layer, including when a tooltip shares a dialog trigger.
type AttachedProps = React.HTMLAttributes<HTMLElement> & {
  options: Settings
  target: React.ReactElement
}
const Attached = React.forwardRef<HTMLElement, AttachedProps>(function Attached(
  { options, target, ...slotProps },
  ref,
) {
  return (
    <Control
      {...options}
      external={
        <Slot {...slotProps} ref={ref}>
          {target}
        </Slot>
      }
    />
  )
})

export function OverlayTriggers({
  sources,
  children,
  focusable,
  click,
  handlers,
  bindings,
}: {
  sources: { id: string; p: Dict; body?: React.ReactNode }[]
  children: React.ReactElement
  focusable: boolean
  click: boolean
  handlers?: UIHandlers
  bindings?: UIBindings
}) {
  let target: React.ReactElement = (
    <Slot
      tabIndex={focusable ? 0 : undefined}
      role={focusable && click ? "button" : undefined}
      onKeyDown={(e) => {
        if (!focusable || e.currentTarget !== e.target || e.defaultPrevented) return
        if (click && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault()
          e.currentTarget.click()
        }
        if (
          (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey)) &&
          sources.some((s) => s.p.component === "shadcn/context-menu")
        ) {
          e.preventDefault()
          const box = e.currentTarget.getBoundingClientRect()
          e.currentTarget.dispatchEvent(
            new MouseEvent("contextmenu", {
              bubbles: true,
              cancelable: true,
              clientX: box.left,
              clientY: box.bottom,
            }),
          )
        }
      }}
    >
      {children}
    </Slot>
  )
  for (const source of sources)
    target = (
      <Attached
        key={source.id}
        options={{ body: source.body, p: source.p, layerId: source.id, handlers, bindings }}
        target={target}
      />
    )
  return target
}

export default function Shadcn({
  p,
  panels,
  body,
  design = false,
  layerId,
  handlers,
  bindings,
}: Settings) {
  return (
    <div
      inert={design || undefined}
      className="md-shadcn"
      style={{ pointerEvents: design ? "none" : undefined, minWidth: 0 }}
    >
      <Control
        panels={panels}
        body={body}
        key={JSON.stringify(p)}
        p={p}
        design={design}
        layerId={layerId}
        handlers={handlers}
        bindings={bindings}
      />
    </div>
  )
}

function Control({
  p,
  panels,
  body,
  design = false,
  layerId = "",
  handlers,
  bindings,
  external,
}: Settings) {
  const [dates, chooseDates] = useState<unknown>()
  const [value, set] = useState("")
  const key = p.component.slice(7)
  const label = p.label,
    desc = p.description
  const rows = panels
    ? panels.map(({ name }, index) => ({ id: String(index), name, detail: "" }))
    : (p.items || "")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean)
        .map((x, i) => {
          const [name, ...parts] = x.split("|")
          return { name: name.trim(), detail: parts.join("|").trim(), id: String(i) }
        })
  const config = readOptions(p.uiConfig, key)
  const otpLength = Number(typedProps("InputOTP", config.InputOTP?.props || {}).maxLength ?? 6)
  const amount = Number.isFinite(+p.amount) ? +p.amount : 0
  const checked = p.checked === "yes"
  const variant =
    p.variant === "outline" || p.variant === "secondary" || p.variant === "destructive"
      ? p.variant
      : "default"
  const size = p.size === "sm" || p.size === "lg" ? p.size : "default"
  const link = safeURL(p.link)
  const action = (item: (typeof rows)[number]) => {
    if (safeURL(item.detail)) window.location.assign(item.detail)
    else set(item.name)
  }
  const trigger = external ?? (
    <Button type="button" variant="outline">
      {label}
    </Button>
  )
  return configureTree(render(), identities, key, p.uiConfig, layerId, design, handlers, bindings)
  function render() {
    switch (key) {
      case "button":
        return link ? (
          <Button variant={variant} size={size} asChild>
            <a href={link}>{label}</a>
          </Button>
        ) : (
          <Button type="button" variant={variant} size={size}>
            {label}
          </Button>
        )
      case "button-group":
        return (
          <ButtonGroup>
            {rows.map((r) => (
              <Button
                type="button"
                key={r.id}
                variant={value === r.name ? "default" : "outline"}
                onClick={() => action(r)}
              >
                {r.name}
              </Button>
            ))}
          </ButtonGroup>
        )
      case "badge":
        return <Badge variant={variant}>{label}</Badge>
      case "avatar":
        return (
          <Avatar>
            <AvatarImage src={safeURL(p.src) || undefined} alt={label} />
            <AvatarFallback>{label}</AvatarFallback>
          </Avatar>
        )
      case "alert":
        return (
          <Alert>
            <AlertTitle>{label}</AlertTitle>
            <AlertDescription>{desc}</AlertDescription>
          </Alert>
        )
      case "card":
        if (panels) {
          const regions = (slot: string) =>
            panels.filter((item) => item.name === slot).map((item) => item.content)
          const header = regions("Header"),
            content = regions("Content"),
            footer = regions("Footer")
          return (
            <Card>
              {header.length > 0 && <CardHeader>{header}</CardHeader>}
              {content.length > 0 && <CardContent>{content}</CardContent>}
              {footer.length > 0 && <CardFooter>{footer}</CardFooter>}
            </Card>
          )
        }
        return (
          <Card>
            <CardHeader>
              <CardTitle>{label}</CardTitle>
              <CardDescription>{desc}</CardDescription>
            </CardHeader>
          </Card>
        )
      case "input":
        return <Input aria-label={label} placeholder={label} />
      case "textarea":
        return <Textarea aria-label={label} placeholder={label} />
      case "label":
        return <Label>{label}</Label>
      case "field":
        return (
          <Field>
            <FieldLabel>
              {label}
              <Input aria-label={label} />
            </FieldLabel>
            <FieldDescription>{desc}</FieldDescription>
          </Field>
        )
      case "input-group":
        return (
          <InputGroup>
            <InputGroupInput aria-label={label} placeholder={label} />
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
          </InputGroup>
        )
      case "input-otp":
        return (
          <InputOTP maxLength={otpLength} aria-label={label}>
            <InputOTPGroup>
              {Array.from({ length: otpLength }, (_, i) => (
                <InputOTPSlot index={i} key={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        )
      case "checkbox":
      case "switch":
        return (
          <Label>
            {key === "checkbox" ? (
              <Checkbox defaultChecked={checked} />
            ) : (
              <Switch defaultChecked={checked} />
            )}
            {label}
          </Label>
        )
      case "slider":
        return <Slider aria-label={label} defaultValue={[amount]} />
      case "progress":
        return <Progress aria-label={label} value={amount} />
      case "calendar":
        return (
          <Calendar
            mode="single"
            selected={dates as Date | undefined}
            onSelect={(d) => chooseDates(d)}
          />
        )
      case "radio-group":
        return (
          <RadioGroup aria-label={label} defaultValue="0">
            {rows.map((r) => (
              <Label key={r.id}>
                <RadioGroupItem value={r.id} />
                {r.name}
              </Label>
            ))}
          </RadioGroup>
        )
      case "toggle":
        return (
          <Toggle defaultPressed={checked} variant="outline">
            {label}
          </Toggle>
        )
      case "toggle-group":
        return (
          <ToggleGroup type="single" variant="outline">
            {rows.map((r) => (
              <ToggleGroupItem key={r.id} value={r.id}>
                {r.name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )
      case "select":
        return (
          <Select>
            <SelectTrigger aria-label={label}>
              <SelectValue placeholder={label} />
            </SelectTrigger>
            <SelectContent>
              {rows.map((r) => (
                <SelectItem key={r.id} value={r.id}>
                  {r.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )
      case "combobox":
        return (
          <Combobox
            items={rows.map((r) => r.name)}
            value={value}
            onSelect={set}
            itemLabel={(x) => x}
            placeholder={value || label}
          />
        )
      case "tabs":
        return (
          <Tabs defaultValue={rows[0]?.id}>
            <TabsList>
              {rows.map((r) => (
                <TabsTrigger key={r.id} value={r.id}>
                  {r.name}
                </TabsTrigger>
              ))}
            </TabsList>
            {rows.map((r) => (
              <TabsContent key={r.id} value={r.id}>
                {panels?.[+r.id]?.content ?? (r.detail || r.name + " · " + desc)}
              </TabsContent>
            ))}
          </Tabs>
        )
      case "accordion":
        return (
          <Accordion type="single" collapsible>
            {rows.map((r) => (
              <AccordionItem key={r.id} value={r.id}>
                <AccordionTrigger>{r.name}</AccordionTrigger>
                <AccordionContent>
                  {panels?.[+r.id]?.content ?? (r.detail || desc)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )
      case "collapsible":
        return (
          <Collapsible>
            <CollapsibleTrigger asChild>{trigger}</CollapsibleTrigger>
            <CollapsibleContent>
              {panels ? panels.map((item) => item.content) : desc}
            </CollapsibleContent>
          </Collapsible>
        )
      case "separator":
        return <Separator />
      case "skeleton":
        return <Skeleton className="h-16 w-full" />
      case "spinner":
        return <Spinner aria-label={label} />
      case "kbd":
        return <Kbd>{label}</Kbd>
      case "empty":
        return (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>{label}</EmptyTitle>
              <EmptyDescription>{desc}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )
      case "item":
        return (
          <Item variant="outline">
            <ItemContent>
              <ItemTitle>{label}</ItemTitle>
              <ItemDescription>{desc}</ItemDescription>
            </ItemContent>
          </Item>
        )
      case "scroll-area":
        return (
          <ScrollArea className="h-28 rounded-lg border">
            {rows.map((r) => (
              <div key={r.id} className="border-b p-3">
                {panels?.[+r.id]?.content ?? r.name}
              </div>
            ))}
          </ScrollArea>
        )
      case "carousel":
        return (
          <Carousel className="mx-12">
            {rows.length > 0 && (
              <CarouselContent>
                {rows.map((r) => (
                  <CarouselItem key={r.id}>
                    {panels?.[+r.id]?.content ?? <Card className="p-8 text-center">{r.name}</Card>}
                  </CarouselItem>
                ))}
              </CarouselContent>
            )}
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        )
      case "table":
        return (
          <Table>
            <TableBody>
              {rows.map((r) => (
                <TableRow key={r.id}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell>{r.detail}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )
      case "chart":
        return (
          <ChartContainer
            config={{ amount: { label, color: "var(--chart-1)" } }}
            className="h-52 w-full"
          >
            <BarChart data={rows.map((r) => ({ name: r.name, amount: Number(r.detail) || 0 }))}>
              <XAxis dataKey="name" />
              <Bar dataKey="amount" fill="var(--chart-1)" radius={5} />
            </BarChart>
          </ChartContainer>
        )
      case "dialog":
        return (
          <Dialog>
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className={body ? "max-h-[90dvh] overflow-y-auto" : undefined}>
              <DialogHeader>
                <DialogTitle>{label}</DialogTitle>
                <DialogDescription>{desc}</DialogDescription>
              </DialogHeader>
              {body}
            </DialogContent>
          </Dialog>
        )
      case "alert-dialog":
        return (
          <AlertDialog>
            <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
            <AlertDialogContent className={body ? "max-h-[90dvh] overflow-y-auto" : undefined}>
              <AlertDialogHeader>
                <AlertDialogTitle>{label}</AlertDialogTitle>
                <AlertDialogDescription>{desc}</AlertDialogDescription>
              </AlertDialogHeader>
              {body}
              <AlertDialogFooter>
                <AlertDialogCancel>{p.cancelText || "Cancel"}</AlertDialogCancel>
                <AlertDialogAction>{p.confirmText || "Continue"}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )
      case "sheet":
        return (
          <Sheet>
            <SheetTrigger asChild>{trigger}</SheetTrigger>
            <SheetContent className={body ? "overflow-y-auto" : undefined}>
              <SheetHeader>
                <SheetTitle>{label}</SheetTitle>
                <SheetDescription>{desc}</SheetDescription>
              </SheetHeader>
              {body}
            </SheetContent>
          </Sheet>
        )
      case "drawer":
        return (
          <Drawer>
            <DrawerTrigger asChild>{trigger}</DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>{label}</DrawerTitle>
                <DrawerDescription>{desc}</DrawerDescription>
              </DrawerHeader>
              {body}
              <DrawerClose asChild>
                <Button>{p.closeText || "Close"}</Button>
              </DrawerClose>
            </DrawerContent>
          </Drawer>
        )
      case "popover":
        return (
          <Popover>
            <PopoverTrigger asChild>{trigger}</PopoverTrigger>
            <PopoverContent>{body ?? desc}</PopoverContent>
          </Popover>
        )
      case "hover-card":
        return (
          <HoverCard>
            <HoverCardTrigger asChild>{trigger}</HoverCardTrigger>
            <HoverCardContent>{body ?? desc}</HoverCardContent>
          </HoverCard>
        )
      case "tooltip":
        return (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>{trigger}</TooltipTrigger>
              <TooltipContent>{body ?? desc}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )
      case "dropdown-menu":
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              {external ?? <Button variant="outline">{value || label}</Button>}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {body}
              {rows.map((r) => (
                <DropdownMenuItem key={r.id} onSelect={() => action(r)}>
                  {r.name}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      case "context-menu":
        return (
          <ContextMenu>
            <ContextMenuTrigger
              asChild={!!external}
              className={
                external ? undefined : "block rounded-lg border border-dashed p-6 text-center"
              }
            >
              {external ?? (value || label)}
            </ContextMenuTrigger>
            <ContextMenuContent>
              {body}
              {rows.map((r) => (
                <ContextMenuItem key={r.id} onSelect={() => action(r)}>
                  {r.name}
                </ContextMenuItem>
              ))}
            </ContextMenuContent>
          </ContextMenu>
        )
      case "menubar":
        return (
          <Menubar>
            <MenubarMenu>
              <MenubarTrigger>{value || label}</MenubarTrigger>
              <MenubarContent>
                {rows.map((r) => (
                  <MenubarItem key={r.id} onSelect={() => action(r)}>
                    {r.name}
                  </MenubarItem>
                ))}
              </MenubarContent>
            </MenubarMenu>
          </Menubar>
        )
      case "command":
        return (
          <Command className="rounded-lg border">
            <CommandInput placeholder={label} />
            <CommandList>
              <CommandEmpty>No matches</CommandEmpty>
              {rows.map((r) => (
                <CommandItem key={r.id} onSelect={() => action(r)}>
                  {r.name}
                  {value === r.name ? " ✓" : ""}
                </CommandItem>
              ))}
            </CommandList>
          </Command>
        )
      case "navigation-menu":
        return (
          <NavigationMenu>
            <NavigationMenuList>
              {rows.map((r) => (
                <NavigationMenuItem key={r.id}>
                  <NavigationMenuLink
                    href={safeURL(r.detail) || undefined}
                    active={value === r.name}
                    onClick={() => set(r.name)}
                  >
                    {r.name}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        )
      case "breadcrumb":
        return (
          <Breadcrumb>
            <BreadcrumbList>
              {rows.map((r, i) => (
                <React.Fragment key={r.id}>
                  {i > 0 && <BreadcrumbSeparator />}
                  <BreadcrumbItem>
                    {i === rows.length - 1 ? (
                      <BreadcrumbPage>{r.name}</BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink href={safeURL(r.detail) || undefined}>
                        {r.name}
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        )
      case "pagination":
        return (
          <Pagination>
            <PaginationContent>
              {rows.map((r) => (
                <PaginationItem key={r.id}>
                  <PaginationLink
                    href={safeURL(r.detail) || "#"}
                    isActive={(value || "0") === r.id}
                    onClick={(e) => {
                      if (!safeURL(r.detail)) e.preventDefault()
                      set(r.id)
                    }}
                  >
                    {r.name}
                  </PaginationLink>
                </PaginationItem>
              ))}
            </PaginationContent>
          </Pagination>
        )
      case "sidebar":
        return (
          <SidebarMenu>
            {rows.map((r) => (
              <SidebarMenuItem key={r.id}>
                <button
                  className="w-full rounded-md p-2 text-left aria-pressed:bg-muted"
                  aria-pressed={value === r.name}
                  onClick={() => action(r)}
                >
                  {r.name}
                </button>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        )
      case "sonner":
        return <SonnerAction message={desc} label={label} />
      default:
        return null
    }
  }
}

function SonnerAction({
  message,
  label,
  duration,
  position,
  closeButton,
  dismissible,
  onDismiss,
  onAutoClose,
  ...rest
}: React.ComponentProps<typeof Button> & {
  message: string
  label: string
  duration?: number
  position?:
    "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"
  closeButton?: boolean
  dismissible?: boolean
  onDismiss?: () => void
  onAutoClose?: () => void
}) {
  return (
    <Button
      type="button"
      {...rest}
      onClick={(e) => {
        rest.onClick?.(e)
        if (!e.defaultPrevented)
          toast(message, { duration, position, closeButton, dismissible, onDismiss, onAutoClose })
      }}
    >
      {label}
    </Button>
  )
}

// Generated part identities · scripts/shadcn-schema.mjs
const identities = identifyParts({
  Button,
  a: "a",
  ButtonGroup,
  Badge,
  Avatar,
  AvatarImage,
  AvatarFallback,
  Alert,
  AlertTitle,
  AlertDescription,
  Card,
  CardHeader,
  CardContent,
  CardFooter,
  CardTitle,
  CardDescription,
  Input,
  Textarea,
  Label,
  Field,
  FieldLabel,
  FieldDescription,
  InputGroup,
  InputGroupInput,
  InputGroupAddon,
  Search,
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  Checkbox,
  Switch,
  Slider,
  Progress,
  Calendar,
  RadioGroup,
  RadioGroupItem,
  Toggle,
  ToggleGroup,
  ToggleGroupItem,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Combobox,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  Separator,
  Skeleton,
  Spinner,
  Kbd,
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
  Item,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ScrollArea,
  div: "div",
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  Table,
  TableBody,
  TableRow,
  TableCell,
  ChartContainer,
  BarChart,
  XAxis,
  Bar,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
  Popover,
  PopoverTrigger,
  PopoverContent,
  HoverCard,
  HoverCardTrigger,
  HoverCardContent,
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  Menubar,
  MenubarMenu,
  MenubarTrigger,
  MenubarContent,
  MenubarItem,
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandItem,
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuLink,
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbSeparator,
  BreadcrumbItem,
  BreadcrumbPage,
  BreadcrumbLink,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  SidebarMenu,
  SidebarMenuItem,
  button: "button",
  SonnerAction,
})
