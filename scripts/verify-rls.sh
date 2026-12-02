#!/usr/bin/env bash
set -euo pipefail

: "${NEXT_PUBLIC_SUPABASE_URL:?Set NEXT_PUBLIC_SUPABASE_URL}"
: "${NEXT_PUBLIC_SUPABASE_ANON_KEY:?Set NEXT_PUBLIC_SUPABASE_ANON_KEY}"

tables=(Brand Product Variant Merch Order OrderItem ReceiptCounter Promo Post Enquiry Setting)
base_url="${NEXT_PUBLIC_SUPABASE_URL%/}/rest/v1"

for table in "${tables[@]}"; do
  response=$(curl -sS -w '\n%{http_code}' "$base_url/$table?select=*&limit=1" \
    -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY" \
    -H "Authorization: Bearer $NEXT_PUBLIC_SUPABASE_ANON_KEY")
  status="${response##*$'\n'}"
  body="${response%$'\n'*}"

  if [[ "$status" != "200" ]]; then
    echo "$table: expected HTTP 200, received $status" >&2
    exit 1
  fi

  if [[ "$body" != "[]" ]]; then
    echo "$table: anonymous access returned data or an unexpected response" >&2
    exit 1
  fi
done

echo "RLS verified: anonymous requests returned no rows from all tables."
