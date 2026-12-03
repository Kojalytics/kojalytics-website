-- The one-time price of Koja Office and an optional sale, set by the owner in /admin/preise (src/lib/price-settings.ts).
-- One row per change, never updated or deleted: the newest row is what the site, the browser apps and the checkout
-- charge, and all rows together are the price history the panel checks a struck-through price against (§ 11 PAngV:
-- lowest price of the last 30 days). Amounts in euro cents; US dollars get the same amount (49 € = $49).
-- Only the service role reads or writes this table: RLS is on and there are no policies.

create table if not exists public.koja_prices (
  id bigint generated always as identity primary key,
  -- From when this state applies. The site switches at once (the admin API rebuilds the pages).
  since timestamptz not null default now(),
  standard_cents integer not null check (standard_cents between 100 and 99900),
  -- The sale price, or null for no sale. Shown with the standard price struck through.
  sale_cents integer check (sale_cents between 100 and 99900 and sale_cents < standard_cents),
  -- The end of the sale (the site switches back by itself), or null: until the owner switches it off.
  sale_ends_at timestamptz,
  label_de text not null default 'Aktion' check (char_length(label_de) between 1 and 40),
  label_en text not null default 'Sale' check (char_length(label_en) between 1 and 40),
  -- The price the running Meta ads name, for the panel's warning only.
  ads_cents integer check (ads_cents between 100 and 99900),
  -- Who or what made the change ("Admin-Panel", "Startwert").
  note text check (char_length(note) <= 200)
);

create index if not exists koja_prices_since_idx on public.koja_prices (since desc);

alter table public.koja_prices enable row level security;

-- The history before the panel, from the code (src/lib/offer.ts, PRs #90 and #101): Cyber Monday 79 € → 49 € with the
-- code CYBER49 from 29 Nov 2026, then 49 € / $49 as the regular price from 3 Dec 2026, 00:00 Berlin time.
insert into public.koja_prices (since, standard_cents, sale_cents, sale_ends_at, label_de, label_en, ads_cents, note)
select * from (values
  ('2026-11-28T23:00:00Z'::timestamptz, 7900, 4900, '2026-12-02T23:00:00Z'::timestamptz, 'Cyber Monday', 'Cyber Monday', null::integer, 'Startwert: Cyber Monday 79 € → 49 € (CYBER49, PR #90)'),
  ('2026-12-02T23:00:00Z'::timestamptz, 4900, null::integer, null::timestamptz, 'Aktion', 'Sale', 4900, 'Startwert: Dauerpreis 49 € / $49 (E1, PR #101)')
) as v(since, standard_cents, sale_cents, sale_ends_at, label_de, label_en, ads_cents, note)
where not exists (select 1 from public.koja_prices);
