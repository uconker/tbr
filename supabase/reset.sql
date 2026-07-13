-- Optional: run this FIRST if you need to start over (e.g. tables already
-- exist from a previous attempt and you want a clean slate).
-- This deletes all data. Only run it if you're okay losing existing entries.

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop table if exists public.entries;
drop table if exists public.profiles;

-- Also clears out any Discord accounts that got stuck mid-signup due to the
-- earlier trigger bug, so you can log in fresh without a leftover broken user.
delete from auth.users;
