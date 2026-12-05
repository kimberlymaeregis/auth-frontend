# AuthFrontend

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 21.2.30.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.


MODULE 11 README.md

# Auth Frontend (Angular 21)

A modern Angular 21 single-page application that implements a complete authentication system and connects to a Node.js/Express backend. Built with Standalone Components, Signals, and the built-in control flow syntax.

## Features

- **Registration** with Reactive Forms, password strength validation, and password confirmation
- **Email verification** via a tokenized link sent by the backend
- **Login** with validation, error display, and `returnUrl` redirect after sign-in
- **Forgot password** and **reset password** flows
- **Protected dashboard** that shows the logged-in user's data and a logout button
- **Signals-based state** in `AuthService` (current user, token, loading, error)
- **HTTP interceptors**: one attaches the JWT to every request, one handles 401/403 errors globally
- **Route guards**: `authGuard` protects private pages, `guestGuard` keeps logged-in users out of auth pages
- **Lazy-loaded routes** for every feature component
- **Session persistence** using `localStorage`

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Angular 21 (standalone components) |
| State | Angular Signals |
| Forms | Reactive Forms |
| HTTP | `HttpClient` with functional interceptors |
| Styling | Plain CSS (global stylesheet) |
| Backend | Node.js + Express + TypeScript (separate repository) |

## Project Structure

```
src/
├── environments/
│   ├── environment.ts
│   └── environment.prod.ts
└── app/
    ├── core/
    │   ├── services/auth.service.ts
    │   ├── interceptors/
    │   │   ├── auth.interceptor.ts
    │   │   └── error.interceptor.ts
    │   └── guards/
    │       ├── auth.guard.ts
    │       └── guest.guard.ts
    ├── features/
    │   ├── auth/
    │   │   ├── login/
    │   │   ├── register/
    │   │   ├── verify-email/
    │   │   ├── forgot-password/
    │   │   └── reset-password/
    │   └── dashboard/
    ├── app.config.ts
    └── app.routes.ts
```

## Prerequisites

- Node.js v20 or v22 (LTS)
- Angular CLI: `npm install -g @angular/cli`
- The backend running locally (see the backend repository)

## Setup

1. **Clone the repository**

   ```bash
   git clone https://github.com/YOUR_USERNAME/auth-frontend.git
   cd auth-frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure the API URL**

   Edit `src/environments/environment.ts` so `apiUrl` matches the port your backend runs on:

   ```ts
   export const environment = {
     production: false,
     apiUrl: 'http://localhost:3001/api',
     frontendUrl: 'http://localhost:4200',
   };
   ```

4. **Start the backend** (in the backend project folder)

   ```bash
   npm run dev
   ```

   The backend must allow requests from `http://localhost:4200` through CORS:

   ```ts
   import cors from 'cors';
   app.use(cors({ origin: 'http://localhost:4200' }));
   ```

5. **Start the frontend**

   ```bash
   ng serve
   ```

   Open http://localhost:4200.

## Routes

| Path | Component | Access |
| --- | --- | --- |
| `/auth/login` | LoginComponent | Guests only |
| `/auth/register` | RegisterComponent | Guests only |
| `/auth/forgot-password` | ForgotPasswordComponent | Guests only |
| `/auth/reset-password?token=...` | ResetPasswordComponent | Guests only |
| `/verify-email?token=...` | VerifyEmailComponent | Public |
| `/dashboard` | DashboardComponent | Logged-in users only |

## Testing the Flows

**Registration and verification**
1. Go to `/auth/register` and submit the form.
2. Open the Ethereal preview URL printed in the backend terminal.
3. Click the verification link, then log in. You should land on the dashboard.

**Password reset**
1. Click "Forgot password?" on the login page and submit your email.
2. Open the reset email from the Ethereal preview URL.
3. Set a new password, then log in with it.

**Protected routes**
1. Log out, then visit `/dashboard` directly. You should be redirected to login.
2. After logging in, you should be sent back to the dashboard.

## Screenshots

> Replace each placeholder with your own screenshot.

| Page | Screenshot |
| --- | --- |
| Register | `![Register](screenshots/register.png)` |
| Registration success | `![Register success](screenshots/register-success.png)` |
| Email verification | `![Verify email](screenshots/verify-email.png)` |
| Login | `![Login](screenshots/login.png)` |
| Forgot password | `![Forgot password](screenshots/forgot-password.png)` |
| Reset password | `![Reset password](screenshots/reset-password.png)` |
| Dashboard | `![Dashboard](screenshots/dashboard.png)` |

## Reflection

**1. What are the three main modern Angular features you used, and how do they improve the developer experience?**

Standalone components, Signals, and the built-in control flow (`@if`, `@switch`). Standalone components remove the need for NgModules, so each component declares its own imports and the code is easier to follow. Signals give simple, fine-grained reactive state without manual subscriptions. Built-in control flow is more readable than `*ngIf` and `*ngSwitch`, and it needs no extra imports.

**2. What is the difference between Signals and RxJS? When would you use each?**

Signals hold a current value and notify consumers when it changes, which makes them ideal for UI state such as the current user, loading flag, or error message. RxJS Observables model streams of events over time, which suits HTTP requests, debouncing input, and combining async sources. In this project, `HttpClient` returns Observables for the API calls, while the results are stored in Signals for the templates.

**3. Why have both an auth interceptor and an error interceptor?**

They have separate jobs. The auth interceptor runs on outgoing requests and attaches the JWT in the `Authorization` header, so no component has to do it. The error interceptor handles incoming failures in one place, for example logging the user out and redirecting to login on a 401. Splitting them keeps each one small and avoids repeating this logic in every service.

**4. How do route guards improve security and user experience?**

Guards stop unauthenticated users from reaching protected pages and redirect them to login, and they send logged-in users away from login and register. This gives a smoother experience, with the `returnUrl` bringing users back to where they were headed. Note that guards are a UX layer only. Real security must still be enforced by the backend, because anyone can bypass frontend checks.

**5. What is lazy loading and why does it matter for performance?**

Lazy loading downloads a feature's code only when its route is visited, using `loadComponent`. This makes the initial bundle smaller, so the app starts faster, and users only download the code for pages they actually use.

**6. Explain the "single source of truth" principle in the context of your AuthService.**

All authentication state (user, token, loading, error) lives in `AuthService`. Components, guards, and interceptors read from its signals instead of keeping their own copies, so they can never disagree about whether the user is logged in. A change in one place updates everything that depends on it.

**7. What challenges did you face connecting the frontend to the backend, and how did you solve them?**

- **Missing stylesheet files:** `ng serve` failed with `NG2008` because `login.component.css` and `register.component.css` did not exist. I created the empty files.
- **Port mismatch:** the frontend called `localhost:3000` while the backend ran on `3001`. I fixed it by updating `apiUrl` in `environment.ts`.
- **CORS errors:** the browser blocked requests from `localhost:4200`. I fixed it by adding the `cors` middleware on the backend with that origin, before the routes.
- **Hidden error details:** the form only showed "Registration failed", so I used the browser's Network tab and console to find the real cause.

**8. How would you add a new feature, such as user profile editing?**

I would follow the same pattern: add a `profile` feature folder with a standalone, lazy-loaded component protected by `authGuard`; add `getProfile` and `updateProfile` methods to a service that return typed Observables; update the `currentUser` signal on success so the whole app reflects the change; and build the form with Reactive Forms and the same validation and error handling as the other pages.

**9. What security considerations did you implement in the frontend?**

- The JWT is attached automatically by an interceptor, and a 401 response clears the session.
- Protected routes use `authGuard`.
- Angular escapes interpolated values by default, which helps prevent XSS.
- Passwords are validated for length and complexity before submission.
- Limitation: storing the token in `localStorage` is simple but exposes it to XSS attacks. A more secure approach is an HttpOnly cookie set by the backend.

**10. How does this project demonstrate "Integrative Programming" concepts?**

It combines separate systems into one working application: an Angular client and a Node.js API communicating over REST with JSON, using JWT for authentication, shared data shapes (TypeScript interfaces matching backend DTOs), CORS configuration, and an email service for verification and password reset. Getting these parts to work together end to end is the core of integration.



MODULE 12 

# Angular 21 Auth & Task Management Frontend

A modern Angular 21 standalone-component frontend with dark-purple glassmorphic UI, JWT authentication, role-based dashboards, and task management.

## Live Demo
- **App:** https://auth-frontend-ten-self.vercel.app
- **Backend API:** https://professional-boilerplate-454d.onrender.com

## Features
- **Login & Registration** (with optional `Age` field, password validation, and confirm password check)
- **Email Verification** (`/verify-email` token handling)
- **Forgot & Reset Password** (`/forgot-password` and `/reset-password` flows)
- **Protected Dashboard** with role-based tabs:
  - **Overview:** User profile summary (`email`, `role`, `age`, `account created`) and live task stats (`Total`, `Pending`, `Done`)
  - **Tasks:** Create, edit, mark done/reopen, search, and filter tasks (plus Admin task assignment, user/state filters, and enable/disable controls)
  - **User Management (Admin Only):** View user directory, create pre-verified users, update roles (`User` / `Admin`), and enable/disable accounts
- **JWT Token Management** (automatic token attachment via HTTP interceptor, `localStorage` persistence, and route guards)
- **Reactive Forms** with inline validation feedback
- **Modern Angular** (Standalone Components, `@if` / `@for` control flow, and Signals)

## Tech Stack
- **Framework:** Angular 21
- **Language:** TypeScript
- **Reactivity & State:** Angular Signals (`signal`, `computed`) + RxJS
- **Routing & HTTP:** Angular Router (with Auth Guards) + `HttpClient` Interceptors
- **Forms:** Angular Reactive Forms

## Screenshots
> Add your screenshots to a `screenshots/` folder in the repository and update the filenames below:

- **Login Page:**
  [screenshots/login.png]
- **Registration Page:**
  [screenshots/register.png]
- **Forgot / Reset Password:**
  [screenshots/forgot-password.png]
- **Dashboard Overview:**
  [screenshots/dashboard.png]
- **Task Management:**
  [screenshots/tasks.png]
- **User Management (Admin):**
  [screenshots/users.png]

## Setup Instructions
1. Clone the repository:
   ```bash
   git clone (https://github.com/kimberlymaeregis/auth-frontend.git)
   cd auth-frontend

Install dependencies:

Bash
npm install
Configure API URLs:

Development: src/environments/environment.ts (http://localhost:3001/api)

Production: src/environments/environment.prod.ts (https://professional-boilerplate-454d.onrender.com/api)

Start the development server:

Bash
ng serve
Open http://localhost:4200 in your browser.

Build for production (dist/auth-frontend/browser):

Bash
npm run build
Deployment
Frontend: Deployed on Vercel (https://auth-frontend-ten-self.vercel.app) with output directory dist/auth-frontend/browser

Backend API: Connects to the Express + TypeORM API on Render (https://professional-boilerplate-454d.onrender.com)
