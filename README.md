# Smart Grocery Inventory App

A household grocery and pantry management application for tracking inventory, planning shopping lists, and organizing recipes.

**Live app:** https://smart-grocery-inventory-app.vercel.app

## Features

- Email and password authentication
- Household and household member management
- Pantry inventory with quantities and expiry dates
- Grocery lists with custom and catalog items
- Recipe and ingredient management
- Low-stock pantry tracking
- PostgreSQL-backed data storage
- Responsive interface

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- PostgreSQL
- Drizzle ORM
- Better Auth
- Zod
- Lucide React
- Vercel Analytics

## Getting Started

### Prerequisites

- Node.js 20 or later
- pnpm
- A PostgreSQL database

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Sakshi-2006/smart-grocery-inventory-app.git
cd smart-grocery-inventory-app
```

2. Install dependencies:

```bash
pnpm install
```

3. Create a `.env.local` file in the project root and add the required database and authentication variables.

```env
DATABASE_URL=your_postgresql_connection_string
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_secret_key
```

4. Start the development server:

```bash
pnpm dev
```

Open http://localhost:3000 in your browser.

## Available Scripts

- `pnpm dev` - Start the development server
- `pnpm build` - Create a production build
- `pnpm start` - Run the production server

## Project Structure

```text
app/          Application routes, layouts, actions, and API endpoints
components/   UI and feature components
lib/          Authentication, database schema, queries, and utilities
public/       Static assets
```

## Data Model

The application includes data models for:

- Users
- Households
- Household members
- Grocery items
- Inventory lots
- Grocery list entries
- Recipes
- Recipe ingredients

## Deployment

The application is configured for deployment on Vercel. Configure the production environment variables in the Vercel project settings and deploy the repository from the `main` branch.

## Author

Sakshi Karwade
