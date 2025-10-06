"use client"

import { Badge } from "@/components/ui/badge"
import { useManagerRole } from "@/hooks/use-manager-role"

interface ManagerRoleBadgeProps {
  managerAddress?: `0x${string}`
  account?: `0x${string}`
}

export function ManagerRoleBadge({ managerAddress, account }: ManagerRoleBadgeProps) {
  const { role } = useManagerRole({ managerAddress, account })

  if (role === "secondary") return <Badge variant="secondary">Secondary Manager</Badge>
  if (role === "tertiary") return <Badge variant="secondary">Tertiary Manager</Badge>
  if (role === "primary") return <Badge variant="secondary">Primary Manager</Badge>
  return null
}


