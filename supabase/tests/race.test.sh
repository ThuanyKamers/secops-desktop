#!/usr/bin/env bash
# Rate limits under parallel requests (migration 0009): 20 copies of the same request sent
# at the same instant must not all get past "1 forum thread every 2 minutes".
# Uses the PG* environment variables, like the other tests. Run after the .sql tests.
set -euo pipefail
uid='a9000000-0000-0000-0000-0000000000a9'
psql -v ON_ERROR_STOP=1 -q -c "insert into auth.users (id, raw_user_meta_data) values ('$uid', '{\"user_name\":\"racer\"}')"
req=$(mktemp)
cat > "$req" <<SQL
begin;
set local role authenticated;
set local request.jwt.claim.sub = '$uid';
select pg_sleep(0.5);
insert into public.forum_threads (category, title, body) values ('general', 'parallel thread', 'x');
select pg_sleep(0.5);
commit;
SQL
for _ in $(seq 1 20); do psql -q -f "$req" >/dev/null 2>&1 & done
wait
n=$(psql -tAc "select count(*) from public.forum_threads where user_id = '$uid'")
rm -f "$req"
if [ "$n" != "1" ]; then echo "SECURITY TEST FAILED: $n parallel threads got past the rate limit"; exit 1; fi
echo "Parallel rate limit test passed."
