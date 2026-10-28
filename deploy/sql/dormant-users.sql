-- Dormant-user cohorts for founder check-ins — READ-ONLY, safe on prod.
--
--   deploy/prod.sh tunnel
--   deploy/prod.sh psql -f deploy/sql/dormant-users.sql
--   deploy/prod.sh tunnel-stop --stop-bastion
--
-- Mirrors backend/src/lifecycle/dormant-cohorts.ts:
--   never-activated  signed up ≥ :activation_days ago, zero DesignSessions and zero RepAttempts
--   went-quiet       activated, but no login / session / rep in the last :quiet_days days
-- "emailable" = verified + reminders still enabled (what the cron would actually send to).
\set activation_days 3
\set quiet_days 14

\echo
\echo '── 1. Cohort sizes ───────────────────────────────────────────────────────'
WITH act AS (
  SELECT u.id, u.email, u.name, u."createdAt", u."lastLoginAt", u."signupSource",
         u."learningRemindersEnabled", u."isEmailVerified",
         u."activationCheckinSentAt", u."winbackCheckinSentAt",
         (SELECT count(*) FROM "DesignSession" s WHERE s."userId" = u.id) AS sessions,
         (SELECT count(*) FROM "RepAttempt"   r WHERE r."userId" = u.id) AS reps,
         GREATEST(u."lastLoginAt",
                  (SELECT max(s."createdAt") FROM "DesignSession" s WHERE s."userId" = u.id),
                  (SELECT max(r."createdAt") FROM "RepAttempt"   r WHERE r."userId" = u.id)) AS last_activity,
         sub."planSlug", sub.status AS sub_status
  FROM "User" u
  LEFT JOIN "Subscription" sub ON sub."userId" = u.id
  WHERE u."isAdmin" = false AND u."isBanned" = false
),
cohorts AS (
  SELECT *,
    CASE
      WHEN sessions = 0 AND reps = 0 AND "createdAt" <= now() - make_interval(days => :activation_days) THEN 'never-activated'
      WHEN (sessions > 0 OR reps > 0) AND last_activity < now() - make_interval(days => :quiet_days)        THEN 'went-quiet'
    END AS cohort
  FROM act
)
SELECT cohort,
       count(*)                                                                     AS users,
       count(*) FILTER (WHERE "isEmailVerified")                                    AS verified,
       count(*) FILTER (WHERE "isEmailVerified" AND "learningRemindersEnabled")     AS emailable,
       count(*) FILTER (WHERE "planSlug" IS NOT NULL AND sub_status = 'ACTIVE')     AS paying
FROM cohorts
WHERE cohort IS NOT NULL
GROUP BY 1 ORDER BY 1;

\echo
\echo '── 2. Signup → activation funnel by week (did they ever start?) ────────────'
WITH act AS (
  SELECT u.id, u."createdAt",
         EXISTS (SELECT 1 FROM "DesignSession" s WHERE s."userId" = u.id) OR
         EXISTS (SELECT 1 FROM "RepAttempt"   r WHERE r."userId" = u.id) AS activated
  FROM "User" u WHERE u."isAdmin" = false
)
SELECT date_trunc('week', "createdAt")::date AS week,
       count(*)                                  AS signups,
       count(*) FILTER (WHERE activated)         AS activated,
       round(100.0 * count(*) FILTER (WHERE activated) / nullif(count(*), 0)) AS pct
FROM act
GROUP BY 1 ORDER BY 1 DESC LIMIT 12;

\echo
\echo '── 3. Never started (newest first, max 200) ───────────────────────────────'
SELECT u.email, u.name, u."createdAt"::date AS signed_up, u."signupSource" AS source,
       u."isEmailVerified" AS verified, u."learningRemindersEnabled" AS reminders,
       u."activationCheckinSentAt"::date AS checkin_sent
FROM "User" u
WHERE u."isAdmin" = false AND u."isBanned" = false
  AND u."createdAt" <= now() - make_interval(days => :activation_days)
  AND NOT EXISTS (SELECT 1 FROM "DesignSession" s WHERE s."userId" = u.id)
  AND NOT EXISTS (SELECT 1 FROM "RepAttempt"   r WHERE r."userId" = u.id)
ORDER BY u."createdAt" DESC LIMIT 200;

\echo
\echo '── 4. Went quiet (most recently active first, max 200) ────────────────────'
WITH act AS (
  SELECT u.id, u.email, u.name, u."createdAt", u."signupSource", u."isEmailVerified",
         u."learningRemindersEnabled", u."winbackCheckinSentAt",
         (SELECT count(*) FROM "DesignSession" s WHERE s."userId" = u.id) AS sessions,
         (SELECT count(*) FROM "RepAttempt"   r WHERE r."userId" = u.id) AS reps,
         GREATEST(u."lastLoginAt",
                  (SELECT max(s."createdAt") FROM "DesignSession" s WHERE s."userId" = u.id),
                  (SELECT max(r."createdAt") FROM "RepAttempt"   r WHERE r."userId" = u.id)) AS last_activity,
         sub."planSlug"
  FROM "User" u
  LEFT JOIN "Subscription" sub ON sub."userId" = u.id
  WHERE u."isAdmin" = false AND u."isBanned" = false
)
SELECT email, name, "createdAt"::date AS signed_up, last_activity::date AS last_active,
       (now()::date - last_activity::date) AS days_quiet, sessions, reps,
       coalesce("planSlug", 'free') AS plan, "signupSource" AS source,
       "isEmailVerified" AS verified, "learningRemindersEnabled" AS reminders,
       "winbackCheckinSentAt"::date AS checkin_sent
FROM act
WHERE (sessions > 0 OR reps > 0)
  AND last_activity < now() - make_interval(days => :quiet_days)
ORDER BY last_activity DESC LIMIT 200;
