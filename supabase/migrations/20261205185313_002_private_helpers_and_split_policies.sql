
-- Move role helpers out of the API-exposed schema (policies reference functions by OID, so they keep working).
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

alter function public.current_app_role() set schema private;
alter function public.has_role(public.app_role[]) set schema private;
alter function public.is_staff() set schema private;

-- Bodies referenced public.* by name, so rewrite them against the new schema.
create or replace function private.has_role(roles public.app_role[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(private.current_app_role() = any(roles), false)
$$;
create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select private.current_app_role() is not null
$$;

revoke execute on function private.current_app_role() from public, anon;
revoke execute on function private.has_role(public.app_role[]) from public, anon;
revoke execute on function private.is_staff() from public, anon;
grant execute on function private.current_app_role() to authenticated;
grant execute on function private.has_role(public.app_role[]) to authenticated;
grant execute on function private.is_staff() to authenticated;

-- The approval guard calls has_role inside a plain-text body: point it at the new schema.
create or replace function public.guard_vehicle_approval() returns trigger
language plpgsql set search_path = '' as $$
begin
  if (select auth.uid()) is not null
     and new.status = 'purchase_approved'
     and (tg_op = 'INSERT' or new.status is distinct from old.status)
     and not private.has_role(array['owner','manager']::public.app_role[]) then
    raise exception 'Samo vlasnik ili menadžer može odobriti kupovinu.';
  end if;
  return new;
end $$;

-- Split "for all" policies so SELECT has a single permissive policy per table.
drop policy listings_write on public.listings;
create policy listings_insert on public.listings for insert to authenticated with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy listings_update on public.listings for update to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[]))) with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy listings_delete on public.listings for delete to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[])));

drop policy saved_searches_write on public.saved_searches;
create policy saved_searches_insert on public.saved_searches for insert to authenticated with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy saved_searches_update on public.saved_searches for update to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[]))) with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy saved_searches_delete on public.saved_searches for delete to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[])));

drop policy cost_estimates_write on public.cost_estimates;
create policy cost_estimates_insert on public.cost_estimates for insert to authenticated with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy cost_estimates_update on public.cost_estimates for update to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[]))) with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy cost_estimates_delete on public.cost_estimates for delete to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[])));

drop policy ai_analyses_write on public.ai_analyses;
create policy ai_analyses_insert on public.ai_analyses for insert to authenticated with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy ai_analyses_update on public.ai_analyses for update to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[]))) with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy ai_analyses_delete on public.ai_analyses for delete to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[])));

drop policy comparisons_write on public.comparisons;
create policy comparisons_insert on public.comparisons for insert to authenticated with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy comparisons_update on public.comparisons for update to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[]))) with check ((select private.has_role(array['owner','manager']::public.app_role[])));
create policy comparisons_delete on public.comparisons for delete to authenticated using ((select private.has_role(array['owner','manager']::public.app_role[])));

drop policy vehicle_images_write on public.vehicle_images;
create policy vehicle_images_insert on public.vehicle_images for insert to authenticated with check ((select private.has_role(array['owner','manager','sales','operations']::public.app_role[])));
create policy vehicle_images_update on public.vehicle_images for update to authenticated using ((select private.has_role(array['owner','manager','sales','operations']::public.app_role[]))) with check ((select private.has_role(array['owner','manager','sales','operations']::public.app_role[])));
create policy vehicle_images_delete on public.vehicle_images for delete to authenticated using ((select private.has_role(array['owner','manager','sales','operations']::public.app_role[])));

drop policy vehicle_documents_write on public.vehicle_documents;
create policy vehicle_documents_insert on public.vehicle_documents for insert to authenticated with check ((select private.has_role(array['owner','manager','operations','finance']::public.app_role[])));
create policy vehicle_documents_update on public.vehicle_documents for update to authenticated using ((select private.has_role(array['owner','manager','operations','finance']::public.app_role[]))) with check ((select private.has_role(array['owner','manager','operations','finance']::public.app_role[])));
create policy vehicle_documents_delete on public.vehicle_documents for delete to authenticated using ((select private.has_role(array['owner','manager','operations','finance']::public.app_role[])));

drop policy repairs_write on public.repairs;
create policy repairs_insert on public.repairs for insert to authenticated with check ((select private.has_role(array['owner','manager','operations']::public.app_role[])));
create policy repairs_update on public.repairs for update to authenticated using ((select private.has_role(array['owner','manager','operations']::public.app_role[]))) with check ((select private.has_role(array['owner','manager','operations']::public.app_role[])));
create policy repairs_delete on public.repairs for delete to authenticated using ((select private.has_role(array['owner','manager','operations']::public.app_role[])));

drop policy transports_write on public.transports;
create policy transports_insert on public.transports for insert to authenticated with check ((select private.has_role(array['owner','manager','operations']::public.app_role[])));
create policy transports_update on public.transports for update to authenticated using ((select private.has_role(array['owner','manager','operations']::public.app_role[]))) with check ((select private.has_role(array['owner','manager','operations']::public.app_role[])));
create policy transports_delete on public.transports for delete to authenticated using ((select private.has_role(array['owner','manager','operations']::public.app_role[])));

create index exchange_rates_created_by_idx on public.exchange_rates (created_by);
