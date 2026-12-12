
export const EMPLOYEE_PERMISSIONS = {
  dashboard: ["view"],

  appointments: ["view", "create", "update", "delete"],

  customers: ["view", "create", "update", "delete"],

  services: ["view"],

  billing: ["view", "create"],

  inventory: ["view", "create", "update"],

  memberships: ["view", "create", "update"],

  feedback: ["view"],

  attendance: ["view"],

  schedule: ["view"],

  payroll: ["view"],

  reports: ["view"],

  marketing: ["view"],
};

// Generate all valid permission strings
export const VALID_EMPLOYEE_PERMISSIONS = Object.entries(
  EMPLOYEE_PERMISSIONS
).flatMap(([module, actions]) =>
  actions.map((action) => `${module}.${action}`)
);
