-- A public answer from Koja Office under a review (set in /admin/bewertungen), with the day it was written.
alter table public.koja_reviews add column if not exists reply text check (char_length(reply) <= 1500);
alter table public.koja_reviews add column if not exists reply_on date;
