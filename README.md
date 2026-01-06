# Anthill Capital - User Onboarding & Dashboard

A modern fintech web application built with Next.js, React, and Supabase for user authentication, onboarding, and dashboard management.

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Row Level Security)
- **Deployment**: Vercel-ready, Render-compatible (Node.js runtime)

## 📋 Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier works)
- npm or yarn package manager

## 🛠️ Setup Instructions

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for your project to be fully provisioned
3. Go to **SQL Editor** in your Supabase dashboard
4. Copy and paste the contents of `supabase/schema.sql` into the editor
5. Run the SQL script to create tables and policies

**Note**: If you already have the base schema set up, you can run `supabase/add_transactions_table.sql` separately to add the transactions table.

### 3. Configure Environment Variables

1. In your Supabase project, go to **Settings** → **API**
2. Copy your **Project URL** and **anon/public key**
3. Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔐 Authentication Flow

1. **Signup**: Users create an account with email, password, and full name
2. **Auto Profile Creation**: A profile is automatically created via database trigger
3. **Onboarding Redirect**: New users are redirected to `/onboarding`
4. **Session Persistence**: Supabase handles secure session management via cookies

## 📝 Onboarding Flow

After signup, users are required to complete:

- Phone number
- Date of birth
- Risk appetite (low/medium/high)
- Investment goal (text)
- KYC checkbox (mock)

Once completed, users are redirected to the dashboard.

## 🗄️ Database Schema

### `profiles` Table
- `id` (UUID, references auth.users)
- `full_name` (TEXT)
- `role` (TEXT: investor | intern | admin)
- `created_at` (TIMESTAMP)

### `onboarding` Table
- `id` (UUID, primary key)
- `user_id` (UUID, references profiles.id)
- `phone` (TEXT)
- `dob` (DATE)
- `risk_level` (TEXT: low | medium | high)
- `investment_goal` (TEXT)
- `kyc_completed` (BOOLEAN)
- `onboarding_completed` (BOOLEAN)
- `created_at`, `updated_at` (TIMESTAMP)

### `transactions` Table
- `id` (UUID, primary key)
- `user_id` (UUID, references profiles.id)
- `type` (TEXT: investment | deposit | withdrawal)
- `amount` (DECIMAL)
- `status` (TEXT: pending | completed | failed)
- `description` (TEXT, optional)
- `created_at`, `updated_at` (TIMESTAMP)

## 🔒 Row Level Security (RLS)

- Users can only read/write their own profile, onboarding, and transaction data
- Admins can read all profiles, onboarding, and transaction data
- All tables have RLS enabled with appropriate policies
- Uses `SECURITY DEFINER` functions to prevent infinite recursion in admin policies

## 🛡️ Route Protection

- `/dashboard` - Protected, requires authentication
- `/onboarding` - Protected, redirects to dashboard if already completed
- `/login` & `/signup` - Redirect authenticated users to dashboard/onboarding

Middleware handles all route protection automatically.

## 📊 Dashboard Features

- **Welcome Card**: Personalized greeting with user name and role
- **Investment Summary**: Real-time calculation of total invested, expected returns, and return percentage based on user's transactions and risk level
- **Recent Activity**: Live transaction history showing all user transactions (investments, deposits, withdrawals)
- **Profile Progress**: Visual progress bar for profile completion
- **Add Transaction**: Interactive form to add new transactions (investment, deposit, or withdrawal)
- **Real-time Updates**: Dashboard automatically updates when transactions are added or modified

## 🎨 UI/UX

- Modern fintech design with green/blue accent colors
- Fully responsive layout
- Card-based dashboard components
- Loading and error states
- Smooth transitions and hover effects

## 🚢 Deployment

### Deployment to Vercel

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

### Deployment to Render

This project is configured for Render's Node.js runtime environment.

#### Prerequisites
- A Render account ([render.com](https://render.com))
- Your code pushed to a Git repository (GitHub, GitLab, or Bitbucket)
- Supabase project set up with environment variables ready

#### Steps

1. **Create a New Web Service**
   - Go to your Render dashboard
   - Click "New +" → "Web Service"
   - Connect your Git repository

2. **Configure Build Settings**
   - **Name**: Choose a name for your service (e.g., `anthill-capital`)
   - **Environment**: Select `Node`
   - **Region**: Choose the closest region to your users
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: Leave empty (or specify if your Next.js app is in a subdirectory)
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Node Version**: `18` or `20` (recommended: `20`)

3. **Add Environment Variables**
   In the "Environment" section, add:
   - `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon/public key

4. **Deploy**
   - Click "Create Web Service"
   - Render will automatically build and deploy your application
   - The first deployment may take 5-10 minutes

#### Important Notes for Render

- **Runtime**: The middleware is explicitly configured to use Node.js runtime (`export const runtime = 'nodejs'`) for compatibility with Render's infrastructure
- **No Edge Runtime**: This project uses Node.js runtime throughout, which is required for Render deployment
- **Environment Variables**: All environment variables must be set in Render's dashboard (not in `.env` files)
- **Auto-Deploy**: Render automatically deploys on every push to your connected branch
- **Custom Domain**: You can add a custom domain in the Render dashboard after deployment

#### Troubleshooting Render Deployment

- **Build Fails**: Check build logs in Render dashboard. Ensure Node version matches your local environment
- **Environment Variables Missing**: Verify all `NEXT_PUBLIC_*` variables are set in Render dashboard
- **Middleware Errors**: Ensure `runtime = 'nodejs'` is set in `src/middleware.ts`
- **Port Issues**: Render automatically sets `PORT` environment variable. Next.js will use it automatically

## 💰 Transaction Management

Users can add transactions through an interactive modal form:
- **Transaction Types**: Investment, Deposit, or Withdrawal
- **Amount**: Decimal value with validation
- **Status**: Pending, Completed, or Failed
- **Description**: Optional note about the transaction
- **Real-time Updates**: Transactions appear immediately without page refresh

### Investment Calculations

Investment totals are calculated dynamically from user transactions:
- **Total Invested**: Sum of completed investments and deposits, minus withdrawals
- **Expected Returns**: Calculated based on risk level:
  - Low risk: 15% return
  - Medium risk: 25% return
  - High risk: 35% return
- **Return Percentage**: Automatically calculated from risk level

## 🔄 Real-time Features

- **Supabase Realtime**: Dashboard subscribes to transaction changes
- **Automatic Updates**: UI updates instantly when transactions are added/modified
- **Cross-tab Sync**: Changes in one browser tab reflect in other tabs
- **No Manual Refresh**: All updates happen automatically

## 📝 Assumptions

- Email verification is handled by Supabase (can be configured in Supabase dashboard)
- KYC is mocked with a checkbox (real implementation would integrate with KYC service)
- Investment returns are calculated based on risk level (real implementation would use market data)
- All users default to 'investor' role on signup
- Phone numbers are stored as text (no validation beyond required field)
- Transaction amounts are in USD (currency conversion not implemented)

## 🔧 Troubleshooting

### "Missing Supabase environment variables"
- Ensure `.env.local` exists with correct variable names
- Restart your dev server after adding environment variables

### "Row Level Security policy violation"
- Check that RLS policies are correctly set up in Supabase
- Verify you're authenticated and using the correct user context

### "Redirect loop"
- Clear browser cookies
- Check middleware logic matches your auth state

### "Transactions not updating"
- Ensure Supabase Realtime is enabled in your project settings
- Check browser console for subscription errors
- Verify RLS policies allow users to read their own transactions

## 🎯 Key Features Summary

✅ User authentication with email/password  
✅ Secure session management with Supabase  
✅ User onboarding flow with profile completion  
✅ Interactive dashboard with real-time updates  
✅ Transaction management (add, view transactions)  
✅ Dynamic investment calculations based on user data  
✅ Row Level Security for data protection  
✅ Responsive design with modern UI/UX  
✅ Real-time synchronization across tabs  

## 📚 Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Supabase Realtime](https://supabase.com/docs/guides/realtime)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 📄 License

This project is for educational/demonstration purposes.

