-- The Five9 Media board card shows only its logo. Clears the starter description
-- from 0003, unless someone has since written their own.
update public.boards
set description = null
where slug = 'five9-media'
  and description = 'Creative, campaign, video, and web requests for the Five9 Media team.';
