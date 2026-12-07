-- What visitors do in the browser versions of the apps (/web/<app>, public/web/kj-limit.js): one row per event.
-- start: the app has loaded. leave: the page was left, with the seconds used on it. limit: the five test minutes are
-- used up and the window appeared. offer: the one-time offer was shown. buy_offer / buy / trial: the buttons of the
-- window (offer price, regular price, trial download). decline: the offer was turned down.
-- No identifier is stored in the visitor's browser for this: `visitor` is a hash of day + address + browser that
-- changes every day (src/lib/web-limit.ts). Read by /admin/web. Only the service role reads or writes: RLS is on and
-- there are no policies.

create table if not exists public.koja_web_events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  app text not null check (char_length(app) between 1 and 40),
  event text not null check (event in ('start', 'leave', 'limit', 'offer', 'buy_offer', 'buy', 'trial', 'decline')),
  lang text not null default 'de' check (lang in ('de', 'en')),
  -- Seconds of use on the page (leave) or in total (limit); null for the other events.
  seconds integer check (seconds between 0 and 86400),
  visitor text not null default '' check (char_length(visitor) <= 40)
);

create index if not exists koja_web_events_at_idx on public.koja_web_events (at desc);

alter table public.koja_web_events enable row level security;
