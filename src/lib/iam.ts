export const ROLES = [
  "superadmin",
  "inventory_manager",
  "order_manager",
  "viewer",
  "custom",
] as const;

export type AdminRole = (typeof ROLES)[number];

export const PERMISSIONS = [
  "users:read",
  "users:manage",
  "roles:manage",
  "products:read",
  "products:write",
  "products:delete",
  "inventory:read",
  "inventory:adjust",
  "orders:read",
  "orders:manage",
  "orders:refund",
  "analytics:read",
  "settings:manage",
  "audit:read",
] as const;

export type Permission = (typeof PERMISSIONS)[number];


export interface PermissionMeta {
  label: string;
  description: string;
  category: "Users & Access" | "Catalog" | "Orders" | "System";
}

export const PERMISSION_DETAILS: Record<Permission, PermissionMeta> = {
  "users:read": {
    label: "View Users",
    description: "View admin profiles, roles, and account status.",
    category: "Users & Access",
  },
  "users:manage": {
    label: "Manage Users",
    description: "Create, edit, suspend, or remove admin accounts.",
    category: "Users & Access",
  },
  "roles:manage": {
    label: "Manage Roles",
    description: "Assign roles and grant extra permissions to admins.",
    category: "Users & Access",
  },
  "products:read": {
    label: "View Products",
    description: "Browse product listings, pricing, and details.",
    category: "Catalog",
  },
  "products:write": {
    label: "Create & Edit Products",
    description: "Add new products and update existing product info.",
    category: "Catalog",
  },
  "products:delete": {
    label: "Delete Products",
    description: "Permanently remove products from the catalog.",
    category: "Catalog",
  },
  "inventory:read": {
    label: "View Inventory",
    description: "Check current stock levels and warehouse counts.",
    category: "Catalog",
  },
  "inventory:adjust": {
    label: "Adjust Stock",
    description: "Manually increase, decrease, or restock item quantities.",
    category: "Catalog",
  },
  "orders:read": {
    label: "View Orders",
    description: "Inspect customer orders, shipping status, and invoices.",
    category: "Orders",
  },
  "orders:manage": {
    label: "Manage Orders",
    description: "Update order statuses, fulfillments, and tracking details.",
    category: "Orders",
  },
  "orders:refund": {
    label: "Issue Refunds",
    description: "Process full or partial refunds on paid orders.",
    category: "Orders",
  },
  "analytics:read": {
    label: "View Analytics",
    description: "Access sales reports, revenue charts, and store metrics.",
    category: "System",
  },
  "settings:manage": {
    label: "Manage Settings",
    description: "Modify store configuration, payment, and tax settings.",
    category: "System",
  },
  "audit:read": {
    label: "View Audit Logs",
    description: "Inspect system activity history and admin action logs.",
    category: "System",
  },
};

export const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  superadmin: [...PERMISSIONS],
  inventory_manager: [
    "products:read",
    "products:write",
    "inventory:read",
    "inventory:adjust",
  ],
  order_manager: [
    "orders:read",
    "orders:manage",
    "analytics:read",
  ],
  viewer: [
    "products:read",
    "inventory:read",
    "orders:read",
    "analytics:read",
  ],
  custom: [],
};

export function getEffectivePermissions(
  role: string,
  extraPermissions: string[] = [],
): Permission[] {
  const validSet = new Set<string>(PERMISSIONS);

  if (role === "superadmin") {
    return [...PERMISSIONS];
  }

  const base =
    ROLE_PERMISSIONS[role as AdminRole] !== undefined
      ? ROLE_PERMISSIONS[role as AdminRole]
      : [];

  const extras = extraPermissions.filter((p): p is Permission =>
    validSet.has(p),
  );

  return Array.from(new Set<Permission>([...base, ...extras]));
}

export function getPermissionDetailsList(permissions: readonly Permission[]) {
  return permissions.map((key) => ({
    key,
    ...PERMISSION_DETAILS[key],
  }));
}

export function hasPermission(
  permissions: readonly string[] | undefined | null,
  required: Permission,
): boolean {
  if (!permissions || permissions.length === 0) return false;
  return permissions.includes(required);
}

export function hasAnyPermission(
  permissions: readonly string[] | undefined | null,
  requiredList: readonly Permission[],
): boolean {
  if (!permissions || permissions.length === 0 || requiredList.length === 0) {
    return false;
  }
  return requiredList.some((perm) => permissions.includes(perm));
}