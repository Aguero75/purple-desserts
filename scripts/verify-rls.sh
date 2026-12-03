#!/usr/bin/env bash
set -euo pipefail

: "${NEXT_PUBLIC_SUPABASE_URL:?Set NEXT_PUBLIC_SUPABASE_URL}"
: "${NEXT_PUBLIC_SUPABASE_ANON_KEY:?Set NEXT_PUBLIC_SUPABASE_ANON_KEY}"
: "${PD_DEV_PROJECT_REF:?Set PD_DEV_PROJECT_REF to the confirmed development project ref}"

if [[ "${PD_DATABASE_ENV:-}" != "dev" ]]; then
  echo "Refusing to run: set PD_DATABASE_ENV=dev only after confirming the development project." >&2
  exit 1
fi

project_host="${NEXT_PUBLIC_SUPABASE_URL#https://}"
project_host="${project_host%%/*}"
if [[ "$project_host" != "$PD_DEV_PROJECT_REF.supabase.co" ]]; then
  echo "Refusing to run: Supabase URL does not match PD_DEV_PROJECT_REF." >&2
  exit 1
fi

tables=(Brand Product Variant Merch Order OrderItem ReceiptCounter Promo Post Enquiry Setting)
base_url="${NEXT_PUBLIC_SUPABASE_URL%/}/rest/v1"

for table in "${tables[@]}"; do
  response=$(curl -sS -w '\n%{http_code}' "$base_url/$table?select=*&limit=1" \
    -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" \
    -H "Authorization: Bearer $NEXT_PUBLIC_SUPABASE_ANON_KEY")
  status="${response##*$'\n'}"
  body="${response%$'\n'*}"

  if [[ "$status" == "200" ]]; then
    if [[ "$body" != "[]" ]]; then
      echo "$table: anonymous access returned data or an unexpected response" >&2
      exit 1
    fi
  elif [[ "$status" == "401" || "$status" == "403" ]]; then
    echo "$table: anonymous reads denied (HTTP $status)"
  else
    echo "$table: expected an empty response or access denial, received HTTP $status" >&2
    exit 1
  fi

  write_status=$(curl -sS -o /dev/null -w '%{http_code}' -X POST "$base_url/$table" \
    -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" \
    -H "Authorization: Bearer $NEXT_PUBLIC_SUPABASE_ANON_KEY" \
    -H "Content-Type: application/json" \
    -H "Prefer: return=minimal" \
    --data '{}')
  if [[ "$write_status" != "401" && "$write_status" != "403" ]]; then
    echo "$table: anonymous write was not rejected (HTTP $write_status)" >&2
    exit 1
  fi
done

echo "RLS verified: anonymous reads returned no rows and writes were rejected for all tables."
