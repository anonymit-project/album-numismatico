-- 2026-12-30: ninguna foto nueva se ve hasta aprobarla. Ya APLICADO en la base real.
-- Aprobar: insert into review.approved_image(storage_uri, approved_by) values (...); update catalog_image set license_verified_on=current_date where storage_uri=...;
create schema if not exists review;
create table if not exists review.approved_image (storage_uri text primary key, approved_at timestamptz not null default now(), approved_by text not null);
revoke all on schema review from anon, authenticated;
insert into review.approved_image(storage_uri, approved_by) select distinct storage_uri, 'revision visual 2026-12-30' from catalog_image where license_verified_on is not null on conflict do nothing;
create or replace function review.hide_unapproved_image() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if new.license_verified_on is not null and not exists (select 1 from review.approved_image a where a.storage_uri = new.storage_uri) then
    new.license_verified_on := null;
  end if;
  return new;
end $$;
drop trigger if exists catalog_image_needs_review on public.catalog_image;
create trigger catalog_image_needs_review before insert or update on public.catalog_image for each row execute function review.hide_unapproved_image();
