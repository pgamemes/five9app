-- The request type menu: these six options, in this order. Every other type is hidden from
-- the menus but kept, so requests already filed under one keep their label and analytics.
update public.request_types
set is_active = false, sort_order = 500
where key not in ('edit-request', 'graphic-design', 'website', 'print-collateral', 'email-campaign', 'other');

insert into public.request_types (key, name, sort_order, is_active) values
  ('edit-request', 'Edit Request', 10, true),
  ('graphic-design', 'Graphic Design', 20, true),
  ('website', 'Website', 30, true),
  ('print-collateral', 'Print & Collateral', 40, true),
  ('email-campaign', 'Email Campaign', 50, true),
  ('other', 'Something Else', 1000, true)
on conflict (key) do update
  set name = excluded.name, sort_order = excluded.sort_order, is_active = true;
