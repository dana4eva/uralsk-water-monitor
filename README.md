# Uralsk Flow

Uralsk Flow is a civic water-service monitor for Oral, West Kazakhstan. It gives residents a simple way to see network conditions, find planned work, report water issues, and discover nearby water services.

**Live demo:** [uralsk-water-monitor.vercel.app](https://uralsk-water-monitor.vercel.app/)

## Features

- Overview dashboard with network health and open reports
- Interactive map centered on Uralsk
- Anonymous issue reporting flow
- Planned-work and alert views
- Searchable directory of nearby water services
- Responsive layout for desktop and mobile
- Optional Supabase integration for map data

## Tech stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Leaflet
- Supabase

## Run locally

### Requirements

- Node.js 20 or later
- npm

### Setup

```bash
git clone https://github.com/dana4eva/uralsk-water-monitor.git
cd uralsk-water-monitor
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment variables

If you use the Supabase-backed map data, create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

The public anon key is intended for client-side use. Never expose a Supabase service-role key in the browser or commit it to the repository.

## Available scripts

```bash
npm run dev    # Start the development server
npm run build  # Create a production build
npm run start  # Start the production server
npm run lint   # Run ESLint
```

## Deployment

The app is configured for deployment on [Vercel](https://vercel.com). Import the repository, select **Next.js**, keep the root directory at `./`, and use the default Next.js output directory.

## Project status

This is a portfolio project and a working product concept. Some map and service-directory entries are demo data and should be replaced with verified local sources before production use.

## License

This project is provided for demonstration and portfolio purposes.
