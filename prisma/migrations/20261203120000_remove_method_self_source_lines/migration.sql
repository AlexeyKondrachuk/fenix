UPDATE "Service"
SET "content" = regexp_replace(
    "content",
    $pattern$(\r?\n)+[ \t]*Источник:[ \t]*https?://(www\.)?psyhoterapevt\.pro(/[^[:space:]]*)?[[:space:]]*$$pattern$,
    ''
)
WHERE "category" = 'methods'
  AND "content" ~ $pattern$(\r?\n)+[ \t]*Источник:[ \t]*https?://(www\.)?psyhoterapevt\.pro(/[^[:space:]]*)?[[:space:]]*$$pattern$;
