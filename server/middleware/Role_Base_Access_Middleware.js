export const permissions = {
  admin: {
    canManageUsers: true,
    canManageProducts: true,
    canViewOrders: true,
    canViewFrontendProducts: true,
    canEditSettings: true,
    canAccessReports: true,
    canAccessLogs: true,
    canAccessUsers: true,
    canViewProducts: true,
    canCreateOrder_user: true,
    canCreateOrder_admin: true,
    canViewAdminDashboard: true,
    canManageSubscriptions: true,
    canViewClientDashboard: true,
    canAccessMarketing: true,
    canSubscribeNewsletter: true,
    canSendEmails: true,
    canSendNotifications: true,
    canManageBanners: true,
    canManageMarketing: true,
  },
  affiliate: {
    canManageUsers: false,
    canManageProducts: false,
    canViewFrontendProducts: true,
    canViewOrders: true,
    canEditSettings: false,
    canAccessReports: false,
    canAccessLogs: false,
    canAccessUsers: false,
    canViewProducts: false,
    canCreateOrder_user: true,
    canCreateOrder_admin: false,
    canViewAdminDashboard: false,
    canViewClientDashboard: true,
    canAccessMarketing: false,
    canSubscribeNewsletter: true,
    canManageMarketing: false,
    canSendEmails: false,
    canSendNotifications: false,
    canManageBanners: false,
  },
};

export const requirePermission = (permission) => (req, res, next) => {
  if (!req.user)
    return res
      .status(401)
      .json({ success: false, message: "Not authenticated" });

  const role = req.user.role;
  const rolePermissions = permissions[role];

  if (!rolePermissions || !rolePermissions[permission]) {
    return res.status(403).json({ success: false, message: "Forbidden" });
  }

  next();
};
