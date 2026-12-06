# PGI Emporium

Run with:

```bash
npm.cmd run dev
npm.cmd run build
```

While `npm.cmd run dev` is running, `/admin` opens a local dashboard preview without login. This preview is disabled in production builds; Firebase writes still require a valid authorized admin account.

## Firebase admin setup

Before using admin login:

1. In Firebase Console, open **Authentication → Sign-in method** and enable **Email/Password**.
2. Under **Authentication → Settings → Authorized domains**, add the domain where the app is hosted. `localhost` is usually available for local development.
3. Deploy the Firebase functions and Realtime Database/Storage rules.
4. Open `/admin/signup` and create the initial admin account. Verify the email, then return to the form and submit the same email and password to finish setup.

The one-time form only accepts the configured `BOOTSTRAP_ADMIN_EMAIL` (defaults to the business email in the function) and is disabled after an admin is registered.

The initial and additional admin profiles are saved in Realtime Database. Passwords are only handled by Firebase Authentication and are never saved in Realtime Database.

The customer comment and reply forms do not require visitor login. Comment updates and deletes are protected by the Realtime Database rules.

## Creating more admin logins

For subsequent accounts, **Admin Sign Up / Create Login** is available from the dashboard sidebar and Dashboard Overview. Only an existing admin can use it. The function creates the Authentication account, grants its admin claim, and saves the user's UID and email profile in `adminProfiles` in Realtime Database.

Install dependencies and deploy the functions and rules:

```bash
npm.cmd install --prefix functions
npx.cmd firebase-tools deploy --only functions,database,storage
```

Cloud Functions deployment may require the Firebase project to use the Blaze billing plan. Add the website's domain to Firebase Authentication's authorized domains so verification links can return to `/admin/signup`.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
