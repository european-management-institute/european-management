#!/usr/bin/env bash
# Misura velocità, accessibilità e SEO delle pagine online con Lighthouse: bash tools/misura.sh
set -u
for schermo in telefono computer; do
  preset=(); [ "$schermo" = computer ] && preset=(--preset=desktop)
  printf '\n%-34s %8s %8s %8s %5s   %s\n' "Da $schermo" Velocita Access. Pratiche SEO 'contenuto principale / blocco / spostamenti'
  for p in / /consulenza-strategica /digital-for-public-policy /management-institute /chi-siamo /en; do
    npx lighthouse "https://europeanmanagement.eu$p" --quiet "${preset[@]}" --chrome-flags='--headless=new' --output=json --output-path=lh.json >/dev/null 2>&1 || { echo "$p: misura non riuscita"; continue; }
    node -e 'const r=JSON.parse(require("fs").readFileSync("lh.json")),c=r.categories,a=r.audits,v=k=>String(Math.round(c[k].score*100));console.log(process.argv[1].padEnd(34),v("performance").padStart(8),v("accessibility").padStart(8),v("best-practices").padStart(8),v("seo").padStart(5),"  ",a["largest-contentful-paint"].displayValue,"/",a["total-blocking-time"].displayValue,"/",a["cumulative-layout-shift"].displayValue);for(const k of ["seo","accessibility","best-practices"])for(const x of c[k].auditRefs)if(a[x.id].score!==null&&a[x.id].score<1)console.log("     da vedere:",a[x.id].title)' "$p"
  done
done
