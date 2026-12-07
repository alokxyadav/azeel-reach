# Seed data

`startups.json`: 78 startups / 151 founders (see DATABASE_SOURCES.md and QA_REPORT.md). `ugc_bharat_innovates_70.csv`: the 70 UGC-directory companies in importer format. `template.csv`: blank template.

Load everything for all users: `npm run seed -- data/startups.json` (needs SUPABASE_SERVICE_ROLE_KEY). Browser-only demo import: `/startups` -> Import.
