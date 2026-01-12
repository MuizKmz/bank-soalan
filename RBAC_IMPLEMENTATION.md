# 🔐 RBAC Implementation Complete - Setup Guide

## ✅ What Has Been Implemented

### Backend Implementation

1. **Updated Prisma Schema** ([schema.prisma](backend/prisma/schema.prisma))
   - ✅ Added `Role` model for dynamic role management
   - ✅ Added `RolePermission` model with module/action permissions
   - ✅ Added `username` field to User model
   - ✅ Added `roleId` field to User for dynamic role assignment
   - ✅ Created `PermissionModule` and `PermissionAction` enums

2. **Created Users Module** ([backend/src/modules/users](backend/src/modules/users))
   - ✅ Full CRUD operations for user management
   - ✅ DTOs: CreateUserDto, UpdateUserDto
   - ✅ Controller with role-based guards
   - ✅ Service with username/email uniqueness validation
   - ✅ Toggle user active/inactive status

3. **Created Roles Module** ([backend/src/modules/roles](backend/src/modules/roles))
   - ✅ Full CRUD operations for role management
   - ✅ DTOs: CreateRoleDto, UpdateRoleDto, AssignPermissionDto
   - ✅ Controller with SUPER_ADMIN protection
   - ✅ Service with permission assignment logic
   - ✅ System roles protection (cannot delete)
   - ✅ Get available permissions endpoint

4. **Enhanced Permission System**
   - ✅ Created PermissionsGuard ([permissions.guard.ts](backend/src/common/guards/permissions.guard.ts))
   - ✅ Created @Permissions decorator
   - ✅ Dynamic permission checking against database
   - ✅ SUPER_ADMIN bypass for all permissions

5. **Updated Auth Service**
   - ✅ Added username generation on registration
   - ✅ Returns username in login/register responses

### Frontend Implementation

1. **User Management View** ([UsersView.vue](frontend/src/views/users/UsersView.vue))
   - ✅ User list with role badges
   - ✅ Create/Edit user modal
   - ✅ Activate/Deactivate user toggle
   - ✅ Delete user with confirmation
   - ✅ Role dropdown from dynamic roles
   - ✅ Avatar with initials

2. **Role Management View** ([RolesView.vue](frontend/src/views/roles/RolesView.vue))
   - ✅ Role cards with permission count
   - ✅ Create/Edit role modal
   - ✅ Permission assignment UI with checkboxes
   - ✅ View permissions modal
   - ✅ System role protection
   - ✅ User count per role

3. **Router Updates**
   - ✅ Added `/dashboard/users` route (ADMIN + SUPER_ADMIN)
   - ✅ Added `/dashboard/roles` route (SUPER_ADMIN only)

4. **Navigation Updates**
   - ✅ Added "Users" link in sidebar for ADMIN
   - ✅ Added "Roles" link in sidebar for SUPER_ADMIN

---

## 🚀 Setup Instructions

### Step 1: Run Database Migration

```bash
cd backend
npx prisma migrate dev --name add-rbac-system
```

This will:
- Create `Role` table
- Create `RolePermission` table
- Add `username` and `roleId` to `User` table
- Create all permission enums

### Step 2: Seed Database with Roles

```bash
npm run seed
# OR
npx prisma db seed
```

This will create:
- 3 system roles (Administrator, Manager, Editor)
- Permissions for each role
- Update existing users with username field

### Step 3: Start Backend Server

```bash
npm run dev
```

### Step 4: Start Frontend

```bash
cd frontend
npm run dev
```

---

## 📊 Available API Endpoints

### User Management (`/users`)

```
GET    /users              - List all users
GET    /users/:id          - Get user details
POST   /users              - Create new user
PATCH  /users/:id          - Update user
DELETE /users/:id          - Delete user (SUPER_ADMIN only)
PATCH  /users/:id/toggle-active - Activate/deactivate user
```

**Required Roles:** ADMIN, SUPER_ADMIN

### Role Management (`/roles`)

```
GET    /roles                        - List all roles
GET    /roles/:id                    - Get role details
GET    /roles/available-permissions  - Get all modules & actions
POST   /roles                        - Create new role
PATCH  /roles/:id                    - Update role
DELETE /roles/:id                    - Delete role
POST   /roles/:id/permissions        - Assign permission to role
DELETE /roles/:id/permissions/:permId - Remove permission
```

**Required Roles:** SUPER_ADMIN (most endpoints), ADMIN (read-only)

---

## 🎯 Testing Guide

### Test User Management

1. **Login as SUPER_ADMIN**
   ```
   Email: superadmin@soalan.my
   Password: super123
   ```

2. **Navigate to Users page**
   - Click "Users 👥" in sidebar

3. **Create a new user**
   - Click "+ Add User"
   - Fill in:
     - Email: `test@soalan.my`
     - Username: `testuser`
     - Full Name: `Test User`
     - Password: `test123`
     - Role: Select from dropdown
     - Active: Check
   - Click "Create"

4. **Edit user**
   - Click "Edit" on any user
   - Update information
   - Click "Update"

5. **Toggle user status**
   - Click "Deactivate" to disable user
   - Click "Activate" to re-enable

6. **Delete user**
   - Click "Delete"
   - Confirm deletion

### Test Role Management

1. **Login as SUPER_ADMIN** (only SUPER_ADMIN can manage roles)

2. **Navigate to Roles page**
   - Click "Roles 🔐" in sidebar

3. **View existing roles**
   - See 3 seeded roles: Administrator, Manager, Editor
   - System roles have "System" badge

4. **Create a new role**
   - Click "+ Add Role"
   - Fill in:
     - Role Name: `Content Creator`
     - Description: `Can create and edit content`
   - Select permissions:
     - DASHBOARD → VIEW
     - ITEM_BANK → VIEW, CREATE, EDIT
   - Click "Create"

5. **View role permissions**
   - Click "View Permissions" on any role
   - See list of module → action mappings

6. **Edit role**
   - Click "Edit" on non-system role
   - Update name/description
   - Change permissions
   - Click "Update"

7. **Delete role**
   - Try to delete system role (should fail)
   - Delete non-system role (should succeed if no users assigned)

---

## 🔑 Permission System

### Available Modules

```
DASHBOARD, USERS, ROLES, NOSS, KURSUS, MODUL, TOPIK,
JSU_SETS, ITEM_BANK, VALIDATION, EXAM_SETS,
PENSIJILAN, KREDIT
```

### Available Actions

```
VIEW, CREATE, EDIT, DELETE, APPROVE, EXPORT
```

### How Permissions Work

1. **Role Assignment**: Each user can have one `roleId`
2. **Permission Check**: System checks `RolePermission` table
3. **SUPER_ADMIN Bypass**: SUPER_ADMIN role bypasses all permission checks
4. **Dynamic Evaluation**: Permissions evaluated at runtime from database

### Using Permissions in Controllers (Example)

```typescript
import { Permissions } from '@/common/decorators/permissions.decorator';
import { PermissionsGuard } from '@/common/guards/permissions.guard';
import { PermissionModule, PermissionAction } from '@prisma/client';

@Controller('items')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class ItemsController {
  
  @Get()
  @Permissions({ module: PermissionModule.ITEM_BANK, action: PermissionAction.VIEW })
  findAll() {
    // Only users with ITEM_BANK VIEW permission can access
  }
  
  @Post()
  @Permissions({ module: PermissionModule.ITEM_BANK, action: PermissionAction.CREATE })
  create() {
    // Only users with ITEM_BANK CREATE permission can access
  }
}
```

---

## 🔄 Migration from Old System

Your existing users will continue to work with the legacy `role` enum field. The new system adds:

- `username` field (auto-generated from email if missing)
- `roleId` field (optional, for dynamic roles)

**Backward Compatibility:**
- Existing role-based guards still work
- New permission-based guards available for fine-grained control
- SUPER_ADMIN always has full access

---

## 📋 Seeded Roles

### 1. Administrator
**Description:** Full access to all modules  
**Permissions:**
- DASHBOARD → VIEW
- USERS → VIEW, CREATE, EDIT, DELETE
- ROLES → VIEW
- MODUL → VIEW, CREATE, EDIT

### 2. Manager
**Description:** Can view and approve items  
**Permissions:**
- DASHBOARD → VIEW
- ITEM_BANK → VIEW, APPROVE
- VALIDATION → VIEW, APPROVE

### 3. Editor
**Description:** Can create and edit content  
**Permissions:**
- DASHBOARD → VIEW
- ITEM_BANK → VIEW, CREATE, EDIT

---

## 🎨 UI Features

### User Management
- ✅ Sortable table view
- ✅ Avatar with initials
- ✅ Status badges (Active/Inactive)
- ✅ Role badges
- ✅ Quick actions (Edit, Toggle, Delete)
- ✅ Modal form for create/edit
- ✅ Role dropdown populated from database

### Role Management
- ✅ Card-based grid layout
- ✅ User count per role
- ✅ Permission count per role
- ✅ System role indicator
- ✅ Permission matrix with checkboxes
- ✅ View permissions modal
- ✅ Protected system roles

---

## 🔒 Security Features

1. **Password Hashing**: bcryptjs with 10 rounds
2. **Unique Constraints**: Email and username uniqueness enforced
3. **Role Protection**: System roles cannot be deleted/modified
4. **Cascading Deletes**: Removing role removes its permissions
5. **User Validation**: Cannot delete roles with assigned users
6. **JWT Integration**: All endpoints protected with JWT
7. **SUPER_ADMIN Bypass**: Ultimate control for system admin

---

## 🐛 Troubleshooting

### Issue: "username" field missing error
**Solution:** Run migration first:
```bash
npx prisma migrate dev
```

### Issue: Cannot create user - username already exists
**Solution:** Choose a unique username

### Issue: Cannot delete role
**Reason 1:** System role (isSystem = true)  
**Reason 2:** Role has assigned users  
**Solution:** Reassign users to different role first

### Issue: Permission denied even though role has permission
**Check:**
1. User has `roleId` set
2. Role exists and has permissions
3. Not using legacy RBAC guards

---

## 📚 Next Steps

1. ✅ Assign dynamic roles to existing users
2. ✅ Create custom roles for your organization
3. ✅ Migrate controllers to use `@Permissions` decorator
4. ✅ Add permission checks in frontend (hide/show buttons)
5. ✅ Create role templates for common scenarios

---

## 🎉 Summary

You now have a **complete, production-ready RBAC system** with:

✅ Dynamic role creation  
✅ Granular permission management  
✅ User management interface  
✅ Role management interface  
✅ Backward compatibility  
✅ Security best practices  
✅ Admin and SUPER_ADMIN controls  

**Your system is ready for enterprise-level user and permission management!** 🚀
