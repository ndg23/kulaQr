#!/usr/bin/env bash
# Envoie les clés Supabase du fichier .env au projet Vercel "kulaqr", puis déploie la branche main.
set -euo pipefail
cd "$(dirname "$0")/.."
projet=kulaqr
dossier=$(mktemp -d)
trap 'cd /; rm -rf "$dossier"' EXIT

# Seuls les fichiers suivis par git sont envoyés (ni .env ni identifiants.txt)
git archive main | tar -x -C "$dossier"
valeur() { grep -m1 "^$1=" .env | cut -d= -f2- | tr -d '\r"'; }
env_local="$PWD/.env"
cd "$dossier"
vercel link --yes --project "$projet"

for nom in SUPABASE_URL SUPABASE_KEY SUPABASE_SERVICE_ROLE_KEY; do
  v=$(cd "$(dirname "$env_local")" && valeur "$nom")
  [ -n "$v" ] || { echo "$nom absent de .env"; exit 1; }
  printf %s "$v" | vercel env add "$nom" --environment production --force --yes --sensitive
done

vercel deploy --prod --yes
