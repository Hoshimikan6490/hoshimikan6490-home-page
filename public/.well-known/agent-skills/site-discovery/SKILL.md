# Site Discovery for Hoshimikan6490

## Purpose

Provide the main agent-facing discovery entry points for this site.

## Available Resources

- `/docs/api` for the human-readable overview
- `/.well-known/api-catalog` for RFC 9727 linkset discovery
- `/openapi.json` for the OpenAPI description

## Notes

- Markdown versions of the pages are served as static files: `/index.md`, `/activity.md`, `/research.md`, `/docs/api.md` (listed in `/llms.txt`).
- The homepage advertises the discovery documents via RFC 8288 Link headers.
