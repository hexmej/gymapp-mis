# 4everLift

**Train around it, not through it.**

Lifters with a sore knee, a cranky shoulder or a stiff ankle usually face two bad options: push through
an exercise that hurts, or skip the workout. 4everLift gives them a third. Pick the lift you planned and
what's bothering you, and it suggests joint-friendlier swaps that train the same muscles with the
equipment you actually have. Each swap is color-coded by how much stress it puts on the affected joint,
with a few simple warm-up drills for each issue.

**Live app:** https://4everlift-mis.vercel.app

> Not medical advice. 4everLift is for general education only. If you have pain or an injury, talk to a
> doctor or physical therapist before training.

## Features

- **Color-coded swap search.** Choose an exercise and one or more issues, and get up to 5 alternatives
  rated Joint-friendly (green), Use caution (yellow), Moderate stress (orange) or Likely aggravating (red).
  A "Best swap" card shows next to your lift. If nothing is easier on the joints, the app says so
  instead of suggesting something worse.
- **10 issues:** lower back pain, knee pain, hip pain, shoulder pain, limited shoulder mobility, elbow
  pain, wrist pain, tight hamstrings, ankle pain and limited ankle mobility.
- **Equipment presets.** Full gym, Home gym, Bodyweight only, or Custom (tick the gear you have).
  Options that need equipment you don't have are hidden, with a "Show all" button to see them.
- **Body map.** Tap a spot on the front or back of a body outline instead of picking issues from a list.
- **Rehab and mobility drills.** Two short warm-ups for every issue.
- **Login.** Email and password accounts through Supabase. Searching works without an account.
- **Saved Swaps.** Save a swap and find it later, grouped by muscle.
- **Profile limitations.** Save your ongoing issues so they're selected automatically on every search,
  and remove one when it's healed.
- **Thumbs up/down feedback.** Rate whether a swap felt okay. Swaps that worked for you move higher next
  time and ones that didn't move lower (they're never hidden). Ratings are per user and per issue, and
  they show on Saved Swaps too.
- **Pain check-ins and Dashboard.** Rate each limitation from 0 to 10 once a day, with an optional note.
  The Dashboard charts each issue over time with your latest score and a trend (up, down or steady).
  Scores of 7 or higher suggest checking with a doctor or physical therapist.
- **Ankle support.** Two ankle issues, ankle-friendly exercises (Box Squat, Heel-Elevated Goblet Squat,
  Leg Press with high foot placement, Seated Calf Raise) and ankle warm-ups.
- **Dark mode**, plus a phone-friendly layout with an account menu on small screens.

## Tech stack

- **Next.js** (App Router, React) for the pages and UI, in plain JavaScript and CSS.
- **Supabase** for login (Supabase Auth) and the database (Postgres). **Row level security** is on for
  every table, so each user can only read and change their own profile, saved swaps, limitations,
  ratings and check-ins.
- **Vercel** for hosting. Every push to `main` deploys the live site.

## How the ranking works

For each search, 4everLift looks at every exercise in its dataset and:

1. **Keeps only real swaps.** An option must train mostly the same main muscles as your lift (so a split
   squat never replaces a deadlift), and it can never be rated worse for your issues than the lift
   you started with.
2. **Sorts by joint rating first.** Every exercise has a 0–5 stress score for each joint. For your issues,
   the worst score decides the color: Joint-friendly options always come before Use caution, which come
   before Moderate stress, and so on. The Best swap is never rated worse than anything below it.
3. **Then by muscle match.** Within the same color, options you can load heavily with your equipment
   (barbell, dumbbells, kettlebells, machines) come before bodyweight and band moves, then the closer
   muscle match wins. At home, at least one bodyweight option always stays in the list.
4. **Then by your feedback.** A thumbs up moves an exercise higher and a thumbs down moves it lower, but
   only among options with the same color. Feedback never makes a harder option outrank an easier one.

## Design decisions

**Why the stress scores are a local dataset instead of an external API.** No public API rates exercises
by joint stress for specific issues like "limited ankle mobility." Exercise APIs list muscles and
equipment, not how hard a movement is on a sore knee. A local file (`data/exercises.js`) lets every
exercise carry consistent, hand-reviewed 0–5 scores for each joint, keeps the ranking fast and
predictable, works offline, and costs nothing. It also makes the scores easy to read, check and fix in
one place.

**Why the app focuses on single-exercise swaps.** The moment that matters is standing in the gym with an
exercise that hurts today. Swapping one lift keeps the rest of someone's program intact, gives a clear
answer quickly, and keeps the advice conservative. Building whole programs would mean guessing at goals,
schedules and medical history, which is beyond what a general-education tool should do.

## Run it locally

You need Node.js 20.9 or newer and a free Supabase project.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.local.example` to `.env.local` and fill in your Supabase project's values (Supabase
   dashboard → Project Settings → API). The app reads two variables:

   ```
   NEXT_PUBLIC_SUPABASE_URL=
   NEXT_PUBLIC_SUPABASE_ANON_KEY=
   ```

   Use the **publishable (anon) key** only, never the secret `service_role` key. `.env.local` is
   git-ignored and must never be committed.

3. Set up the database: in Supabase, open **SQL Editor → New query**, paste the contents of
   `supabase/schema.sql` and click **Run**. It creates every table with row level security. (The other
   files in `supabase/` are the same changes split up, for databases created before each feature.)

4. In Supabase under **Authentication → Providers → Email**, turn off **Confirm email** so new accounts
   can log in right away.

5. Start the dev server:

   ```bash
   npm run dev
   ```

   Then open http://localhost:3000. Searching works even without Supabase; login, Saved Swaps, Profile,
   Check-in and Dashboard need it.

To check a production build, run `npm run build`.

## Project layout

- `data/exercises.js`: 83 exercises (muscles, required equipment and 0–5 stress scores per joint),
  the 10 issues, equipment presets and drills
- `lib/recommend.js`: ratings, muscle matching and the ranking rules
- `app/`: the pages (Search, Saved, Check-in, Dashboard, Profile, Log in) and shared components
- `supabase/`: SQL for the tables and row level security policies

## About

Built with [Claude Code](https://claude.com/claude-code) for MIS325.

**Not medical advice.** 4everLift is for general education only and does not diagnose or treat any
condition. Joint stress ratings are general estimates and may not match how your body responds. If you
have pain, an injury or a medical condition, talk to a doctor or physical therapist before training, and
stop any exercise that causes sharp or worsening pain.
