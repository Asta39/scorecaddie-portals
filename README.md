<div align="center">
  <h1>ScoreCaddie Portals 🏌️‍♂️</h1>
  <p>The administrative backbone for golf clubs managing the ScoreCaddie ecosystem.</p>
</div>

---

## 📖 Overview

**ScoreCaddie Portals** is a powerful web-based dashboard built with **Next.js** and **React**. It serves as the control center for Club Admins to manage members, competitions, tee sheets, and club communications.

### 🌟 Key Features

- **Tee Sheet Generator:** Effortlessly generate competition starting sheets based on players' preferred time windows.
- **Live Scoring Dashboard:** Monitor player scores in real-time as they are entered on the course.
- **News Feed Management:** Publish announcements, fixtures, and result highlights directly to the players' mobile app.
- **Automated Notifications:** An in-app Notification Bell alerts admins instantly (e.g., when a player underpays an entry fee).
- **Member Directory:** Full oversight over club memberships, handicaps, and player profiles.

## 🛠 Tech Stack

- **Framework:** [Next.js](https://nextjs.org/)
- **UI Library:** React & [TailwindCSS](https://tailwindcss.com/)
- **Components:** [shadcn/ui](https://ui.shadcn.com/)
- **Database / Backend:** [Supabase](https://supabase.com/)

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or pnpm
- A Supabase Project (Shared with the Player App)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Asta39/scorecaddie-portals.git
   cd scorecaddie-portals
   ```

2. **Install dependencies** (pnpm workspace; `pnpm-lock.yaml` at the root is the only lockfile):
   ```bash
   pnpm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the Development Server:**
   ```bash
   pnpm dev:club-admin    # or dev:super-admin, dev:website
   ```
   Navigate to `http://localhost:3000` to access the portal.

---
<div align="center">
  <i>Empowering clubs to run smoother competitions.</i>
</div>
