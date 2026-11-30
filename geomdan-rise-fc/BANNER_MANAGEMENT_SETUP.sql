-- RISE FC 메인 배너 관리 설정
-- Supabase SQL Editor에서 전체 실행하세요.
create table if not exists public.rise_fc_site_banners (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  alt_text text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.rise_fc_site_banners enable row level security;
drop policy if exists "Public can view RISE FC banners" on public.rise_fc_site_banners;
create policy "Public can view RISE FC banners" on public.rise_fc_site_banners for select using (true);
drop policy if exists "RISE FC admins manage banners" on public.rise_fc_site_banners;
create policy "RISE FC admins manage banners" on public.rise_fc_site_banners for all to authenticated
using (exists (select 1 from public.rise_fc_admins a where a.user_id = auth.uid()))
with check (exists (select 1 from public.rise_fc_admins a where a.user_id = auth.uid()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('rise-fc-banners','rise-fc-banners',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true, file_size_limit=10485760, allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "Public can view RISE FC banner files" on storage.objects;
create policy "Public can view RISE FC banner files" on storage.objects for select using (bucket_id='rise-fc-banners');
drop policy if exists "RISE FC admins upload banner files" on storage.objects;
create policy "RISE FC admins upload banner files" on storage.objects for insert to authenticated
with check (bucket_id='rise-fc-banners' and exists (select 1 from public.rise_fc_admins a where a.user_id=auth.uid()));
drop policy if exists "RISE FC admins delete banner files" on storage.objects;
create policy "RISE FC admins delete banner files" on storage.objects for delete to authenticated
using (bucket_id='rise-fc-banners' and exists (select 1 from public.rise_fc_admins a where a.user_id=auth.uid()));

-- 현재 홈페이지에 기본으로 들어가 있던 배너 3장을 관리 목록에 등록
insert into public.rise_fc_site_banners (image_url, alt_text, sort_order)
select v.image_url, v.alt_text, v.sort_order
from (values
  ('images/rise-hero.png', '라이즈FC 경기 사진', 0),
  ('images/rise-squad.png', '라이즈FC 선수단 단체사진', 1),
  ('images/rise-uniform.jpg', '라이즈FC 공식 유니폼', 2)
) as v(image_url, alt_text, sort_order)
where not exists (select 1 from public.rise_fc_site_banners);
