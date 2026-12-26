-- What the import analysis (step 1) needs on top of the existing tables.

-- Euro emission class decides whether a used car can be imported at all. Null = unknown.
alter table public.listings add column euro_class smallint check (euro_class between 1 and 7);
alter table public.vehicles add column euro_class smallint check (euro_class between 1 and 7);

-- Margin = profit / sale price. The database calculates it, so it can never disagree with the other two numbers.
alter table public.cost_estimates add column margin_percent numeric
  generated always as (case when estimated_resale > 0 then round(gross_profit / estimated_resale * 100, 2) end) stored;

-- ===== Import cost rules: shared defaults + a company's own =====
-- company_id null   = shared default, visible to every company, changed only by the platform.
-- company_id filled = that company's own rule (its transport price, its špediter...).
alter table public.import_cost_rules
  add column company_id uuid references public.companies(id) default private.current_company_id(),
  -- Null = always applies; true/false = only with/without proof of origin (EUR.1 or invoice statement).
  add column requires_origin_proof boolean,
  -- Null = every source country.
  alter column origin_country drop not null;
create index import_cost_rules_company_idx on public.import_cost_rules (company_id);

create policy company_isolation_select on public.import_cost_rules as restrictive for select to authenticated
  using (company_id is null or company_id = (select private.current_company_id()));
create policy company_isolation_insert on public.import_cost_rules as restrictive for insert to authenticated
  with check (company_id = (select private.current_company_id()));
create policy company_isolation_update on public.import_cost_rules as restrictive for update to authenticated
  using (company_id = (select private.current_company_id()))
  with check (company_id = (select private.current_company_id()));

-- The values that lib/import-assumptions.ts holds today. Not checked with UIO or a špediter, so is_verified = false.
-- There is no row for "without proof of origin": that rate depends on the tariff line and must be entered.
insert into public.import_cost_rules
  (company_id, origin_country, name, category, calc_method, value, requires_origin_proof, effective_from, is_verified, source_note)
values
  (null, null, 'PDV pri uvozu', 'vat', 'percent_of_vat_base', 17, null, '2026-12-24', false, 'Unio Iske, 24.12.2026.'),
  (null, null, 'Carina uz dokaz o porijeklu', 'customs', 'percent_of_customs_value', 0, true, '2026-12-24', false, 'Unio Iske, 24.12.2026.');

insert into public.exchange_rates (base, quote, rate, effective_date, source, is_official)
values ('CHF', 'BAM', 2.114639, '2026-12-24', 'CBBiH srednji kurs', true)
on conflict (base, quote, effective_date) do nothing;
