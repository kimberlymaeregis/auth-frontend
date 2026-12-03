import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { TaskService } from '../../core/services/task.service';
import { SaveTaskPayload, TaskItem, TaskPriority, TaskStatus } from '../../core/services/task.model';
import { AdminUserItem, AdminUserService, UserRole } from '../../core/services/admin-user.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  private authService = inject(AuthService);
  private taskService = inject(TaskService);
  private adminUserService = inject(AdminUserService);
  private fb = inject(FormBuilder);

  currentUser = this.authService.currentUser;
  isLoggedIn = this.authService.isLoggedIn;
  isAdmin = computed(() => (this.currentUser() as any)?.role === 'Admin');

  activeTab = signal<'overview' | 'tasks' | 'users'>('overview');

  // Tasks state
  tasks = signal<TaskItem[]>([]);
  search = signal('');
  statusFilter = signal<'All' | TaskStatus>('All');
  priorityFilter = signal<'All' | TaskPriority>('All');
  userFilter = signal<string>('All');
  stateFilter = signal<'All' | 'Active' | 'Disabled'>('All');

  showCreateForm = signal(false);
  editingTaskId = signal<number | null>(null);
  isLoadingTasks = signal(false);
  isSaving = signal(false);
  successMessage = signal<string | null>(null);
  errorMessage = signal<string | null>(null);

  totalCount = computed(() => this.tasks().length);
  pendingCount = computed(() => this.tasks().filter((t) => t.status === 'Pending').length);
  doneCount = computed(() => this.tasks().filter((t) => t.status === 'Done').length);
  disabledCount = computed(() => this.tasks().filter((t) => t.isDisabled).length);

  filteredTasks = computed(() => {
    const q = this.search().trim().toLowerCase();
    const status = this.statusFilter();
    const priority = this.priorityFilter();
    const uFilter = this.userFilter();
    const sFilter = this.stateFilter();

    return this.tasks().filter((t) => {
      if (status !== 'All' && t.status !== status) return false;
      if (priority !== 'All' && t.priority !== priority) return false;
      if (this.isAdmin()) {
        if (uFilter !== 'All' && String(t.userId) !== uFilter) return false;
        if (sFilter === 'Active' && t.isDisabled) return false;
        if (sFilter === 'Disabled' && !t.isDisabled) return false;
      }
      if (
        q &&
        !t.title.toLowerCase().includes(q) &&
        !(t.description ?? '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  });

  // User Management state (Admin)
  users = signal<AdminUserItem[]>([]);
  userSearch = signal('');
  userRoleFilter = signal<'All' | 'Admin' | 'User' | 'Disabled'>('All');
  showAddUserForm = signal(false);
  isLoadingUsers = signal(false);

  adminCount = computed(() => this.users().filter((u) => u.role === 'Admin').length);
  disabledUsersCount = computed(() => this.users().filter((u) => !u.isActive).length);

  filteredUsers = computed(() => {
    const q = this.userSearch().trim().toLowerCase();
    const filter = this.userRoleFilter();

    return this.users().filter((u) => {
      if (filter === 'Admin' && u.role !== 'Admin') return false;
      if (filter === 'User' && u.role !== 'User') return false;
      if (filter === 'Disabled' && u.isActive) return false;
      if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  });

  taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(140)]],
    priority: ['Medium' as TaskPriority],
    dueDate: [''],
    description: [''],
    userId: [0],
  });

  userForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    role: ['User' as UserRole],
    age: [''],
  });

  ngOnInit(): void {
    this.loadTasks();
    if (this.isAdmin()) {
      this.loadUsers();
    }
  }

  setTab(tab: 'overview' | 'tasks' | 'users'): void {
    this.activeTab.set(tab);
    this.clearAlerts();
  }

  loadTasks(): void {
    this.isLoadingTasks.set(true);
    const req$ = this.isAdmin()
      ? this.taskService.getAllTasksAdmin()
      : this.taskService.getMyTasks();

    req$.subscribe({
      next: (data) => {
        this.tasks.set(data);
        this.isLoadingTasks.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load tasks.');
        this.isLoadingTasks.set(false);
      },
    });
  }

  openNewTask(): void {
    this.clearAlerts();
    this.editingTaskId.set(null);
    this.taskForm.reset({
      title: '',
      priority: 'Medium',
      dueDate: '',
      description: '',
      userId: (this.currentUser() as any)?.id ?? 0,
    });
    this.showCreateForm.set(true);
  }

  openEditTask(task: TaskItem): void {
    this.clearAlerts();
    this.showCreateForm.set(false);
    this.editingTaskId.set(task.id);
    this.taskForm.reset({
      title: task.title,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      description: task.description ?? '',
      userId: task.userId ?? 0,
    });
  }

  cancelForm(): void {
    this.showCreateForm.set(false);
    this.editingTaskId.set(null);
  }

  submitTask(): void {
    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    const raw = this.taskForm.getRawValue();
    const payload: SaveTaskPayload = {
      title: raw.title.trim(),
      priority: raw.priority,
      dueDate: raw.dueDate || null,
      description: raw.description.trim() || null,
      ...(this.isAdmin() && raw.userId ? { userId: Number(raw.userId) } : {}),
    };

    this.isSaving.set(true);
    this.clearAlerts();
    const editId = this.editingTaskId();

    if (editId !== null) {
      this.taskService.updateTask(editId, payload).subscribe({
        next: (updated) => {
          this.tasks.update((list) => list.map((t) => (t.id === editId ? updated : t)));
          this.successMessage.set('Task updated.');
          this.cancelForm();
          this.isSaving.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err?.error?.message || 'Could not update task.');
          this.isSaving.set(false);
        },
      });
    } else {
      this.taskService.createTask(payload).subscribe({
        next: (created) => {
          this.tasks.update((list) => [created, ...list]);
          this.successMessage.set('Task created successfully.');
          this.cancelForm();
          this.isSaving.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err?.error?.message || 'Could not create task.');
          this.isSaving.set(false);
        },
      });
    }
  }

  toggleDone(task: TaskItem): void {
    this.clearAlerts();
    this.taskService.toggleStatus(task.id).subscribe({
      next: (updated) => {
        this.tasks.update((list) => list.map((t) => (t.id === task.id ? updated : t)));
        this.successMessage.set('Task updated.');
      },
      error: () => this.errorMessage.set('Could not update task status.'),
    });
  }

  toggleDisableTask(task: TaskItem): void {
    this.clearAlerts();
    this.taskService.toggleDisableAdmin(task.id).subscribe({
      next: (updated) => {
        this.tasks.update((list) => list.map((t) => (t.id === task.id ? updated : t)));
        this.successMessage.set(
          `Task "${updated.title}" has been ${updated.isDisabled ? 'disabled' : 'enabled'}.`
        );
      },
      error: () => this.errorMessage.set('Could not update task state.'),
    });
  }

  // User Management methods (Admin)
  loadUsers(): void {
    this.isLoadingUsers.set(true);
    this.adminUserService.getUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        this.isLoadingUsers.set(false);
      },
      error: () => this.isLoadingUsers.set(false),
    });
  }

  createUser(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    const raw = this.userForm.getRawValue();
    this.clearAlerts();
    this.isSaving.set(true);

    this.adminUserService
      .createUser({
        name: raw.name.trim(),
        email: raw.email.trim(),
        password: raw.password,
        role: raw.role,
        age: raw.age ? Number(raw.age) : null,
      })
      .subscribe({
        next: (created) => {
          this.users.update((list) => [...list, created]);
          this.successMessage.set(`Created verified ${created.role} account for ${created.name}.`);
          this.userForm.reset({ name: '', email: '', password: '', role: 'User', age: '' });
          this.showAddUserForm.set(false);
          this.isSaving.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err?.error?.message || 'Could not create user.');
          this.isSaving.set(false);
        },
      });
  }

  changeUserRole(user: AdminUserItem, role: UserRole): void {
    this.clearAlerts();
    this.adminUserService.updateRole(user.id, role).subscribe({
      next: (updated) => {
        this.users.update((list) =>
          list.map((u) => (u.id === user.id ? { ...u, role: updated.role } : u))
        );
        this.successMessage.set(`${user.name} role updated to ${updated.role}.`);
      },
      error: (err) => this.errorMessage.set(err?.error?.message || 'Could not update role.'),
    });
  }

  toggleUserActive(user: AdminUserItem): void {
    this.clearAlerts();
    this.adminUserService.toggleActive(user.id).subscribe({
      next: (updated) => {
        this.users.update((list) =>
          list.map((u) => (u.id === user.id ? { ...u, isActive: updated.isActive } : u))
        );
        this.successMessage.set(
          `${user.name} has been ${updated.isActive ? 'enabled' : 'disabled'}.`
        );
      },
      error: (err) => this.errorMessage.set(err?.error?.message || 'Could not update user status.'),
    });
  }

  logout(): void {
    this.authService.logout();
  }

  private clearAlerts(): void {
    this.successMessage.set(null);
    this.errorMessage.set(null);
  }

  get tf() {
    return this.taskForm.controls;
  }

  get uf() {
    return this.userForm.controls;
  }
}
