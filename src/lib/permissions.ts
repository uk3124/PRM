
export const checkPermission = (user: { role: string; permissions?: string }, permission: string): boolean => {
    if (user.role === 'DEV_ADMIN') return true;
    if (user.role !== 'BUSINESS_ADMIN') return false;

    // Business Admin Default Permissions
    const defaultPermissions = ['access:dashboard', 'access:users', 'access:forms', 'access:reports', 'access:dashboards', 'access:settings'];

    // Check if implicitly allowed by default
    if (defaultPermissions.includes(permission)) return true;

    // Check explicit permissions from string
    const userPermissions = (user.permissions || '').split(',').map(p => p.trim());
    return userPermissions.includes(permission);
};
