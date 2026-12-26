-- New enum values live in their own migration: Postgres can't use a new value
-- in the same transaction that adds it, and 006 needs both.

-- Papirologija: špediter, prevodi, takse.
alter type public.expense_category add value if not exists 'paperwork' after 'homologation';

-- Import VAT is charged on customs value + customs duty, which the older methods could not express.
alter type public.cost_calc_method add value if not exists 'percent_of_vat_base';
