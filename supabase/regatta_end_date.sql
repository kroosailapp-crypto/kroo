-- Multi-day regattas: optional last day, same MM/DD/YYYY text format as `date`.
-- NULL = a one-day regatta.
alter table public.regattas add column if not exists end_date text;
