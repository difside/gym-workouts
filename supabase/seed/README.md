# Seed Data

Use this directory for seed scripts that migrate the current static workout catalog into Supabase.

Recommended seed order:

1. Create admin profile/role.
2. Insert exercises.
3. Insert exercise media with license status.
4. Insert workout templates.
5. Insert workout template items ordered by section.

Do not seed unlicensed third-party media as production-ready content. Mark prototype references as `draft_external`.
