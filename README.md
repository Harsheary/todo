# Honey Tasks (Expo + InsForge)

A simple todo app built with Expo React Native, now backed by InsForge for authentication and database storage.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   EXPO_PUBLIC_INSFORGE_URL=https://your-app-key.your-region.insforge.app
   EXPO_PUBLIC_INSFORGE_ANON_KEY=your-public-anon-key
   ```

3. Start the app:

   ```bash
   npx expo start
   ```

## Backend Notes (InsForge CLI)

Use `npx @insforge/cli` for all backend tasks:

```bash
npx @insforge/cli whoami
npx @insforge/cli current
```

Current backend schema for todos:

- `id` UUID primary key
- `user_id` UUID references `auth.users(id)`
- `text` text
- `due_date` date
- `created_at` timestamptz
- `updated_at` timestamptz

RLS is enabled so users can only read/write their own todos.

## Authentication

- Email/password sign up and sign in are implemented in the app.
- New users may need to verify email first depending on your InsForge auth settings.

## Scripts

- `npm run start`
- `npm run android`
- `npm run ios`
- `npm run web`
- `npm run lint`
