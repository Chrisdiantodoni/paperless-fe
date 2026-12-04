import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@workspace/ui/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@workspace/ui/components/ui/sidebar"
import { CaretUpDownIcon, SignOutIcon } from "@phosphor-icons/react"
import type { UserData } from "@workspace/types/user.type"
import { logout } from "@/server/auth"

export function NavUser({ user }: { user: UserData }) {
  const { isMobile } = useSidebar()
  const { details, occupation, work_unit: workUnit } = user.hris_user.staff
  const displayName = details.fullname || details.name || user.hris_user.username
  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
  const roles = user.roles.map((role) => role.name).join(", ")

  const handleLogout = async () => {
    await logout()
    window.location.href = import.meta.env.VITE_PORTAL_URL || "/"
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <Avatar className="h-8 w-8 rounded-lg">
                <AvatarImage
                  src={details.photo_path ?? undefined}
                  alt={displayName}
                />
                <AvatarFallback className="rounded-lg">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">
                  {displayName}
                </span>
                <span className="truncate text-xs">
                  {occupation?.name || roles || user.hris_user.username}
                </span>
              </div>
              <CaretUpDownIcon className="ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-72"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-3 px-2 py-2 text-left">
                <Avatar className="size-10 rounded-lg">
                  <AvatarImage
                    src={details.photo_path ?? undefined}
                    alt={displayName}
                  />
                  <AvatarFallback className="rounded-lg">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-sm font-medium">{displayName}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    @{user.hris_user.username}
                  </p>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel className="space-y-2 px-3 py-2 font-normal">
                {occupation?.name && (
                  <div>
                    <p className="text-xs text-muted-foreground">Jabatan</p>
                    <p className="truncate text-sm">{occupation.name}</p>
                  </div>
                )}
                {workUnit?.name && (
                  <div>
                    <p className="text-xs text-muted-foreground">Unit kerja</p>
                    <p className="truncate text-sm">{workUnit.name}</p>
                  </div>
                )}
                {roles && (
                  <div>
                    <p className="text-xs text-muted-foreground">Role</p>
                    <p className="text-sm break-words">{roles}</p>
                  </div>
                )}
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <SignOutIcon />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
