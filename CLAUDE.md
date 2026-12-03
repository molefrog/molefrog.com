# Repository
Public repo: https://github.com/molefrog/molefrog.com — use `gh` CLI to check failed builds, deployments, PR checks, etc.

# Development Commands
- `bun dev` - Start dev server
- `bun run build` - Build for production
- `bun start` - Run production build
- `bun lint` - Run oxlint
- `bun run postbuild` - Generate sitemap (automatically runs after build)

**IMPORTANT: Always use `bun` instead of `npm` or `yarn`. Use `bun --bun` for builds and running scripts to ensure bun's runtime is used.**

**DO NOT run `bun run build` - it breaks the dev server. Use `bun dev` for development.**

# How to Develop
1. `bun install` - install dependencies.
2. Decrypt the licensed fonts (see "Claude Web Setup" below, or `bun run decrypt-fonts` locally). Without them the serif and mono fonts fall back.
3. `bun dev` - dev server on http://localhost:3000. Check UI changes there (e.g. with Playwright screenshots) before committing.
4. `bun lint` before pushing.

**Lockfile:** Cloudflare Workers Builds installs with `bun install --frozen-lockfile`, so the deploy fails if `bun.lock` is out of date. If `bun install` changes `bun.lock`, commit it.

**Checking a production build:** don't build in the working tree. Copy the repo elsewhere (without `.next`, `out`, `node_modules`), then run `bun install --frozen-lockfile && bun --bun run build` there.

# Claude Web Setup
When running in Claude Code on the web, decrypt the licensed fonts before starting the dev server. The `AGE_KEY` env var is available in the environment.

```bash
curl -sL https://github.com/FiloSottile/age/releases/download/v1.3.1/age-v1.3.1-linux-amd64.tar.gz | tar xz \
  && printf '%s\n' "$AGE_KEY" > /tmp/age_key.txt \
  && ./age/age -d -i /tmp/age_key.txt -o /tmp/fonts.tar.gz styles/fonts/fonts.age \
  && tar xzf /tmp/fonts.tar.gz -C styles/fonts \
  && rm -rf /tmp/age_key.txt /tmp/fonts.tar.gz ./age
```

# Cloudflare (wrangler)
`CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` env vars are available on the web. Use `wrangler` to inspect Cloudflare resources — deployments, KV data, logs, etc.

```bash
wrangler deployments list              # recent deployments
wrangler versions list                 # worker versions
wrangler kv key list --namespace-id <id>  # list KV keys
wrangler kv key get --namespace-id <id> "key"  # read KV value
wrangler tail --format json            # tail live logs
```

# Testing
No specific testing commands found in package.json. If tests are added later, commands should be added here.

# Code Style Guidelines
- **TypeScript**: Use strict type checking (`strict: true`, `strictNullChecks: true`)
- **Imports**: Group imports by external libraries first, then local components, then styles
- **Component Structure**: 
  - React functional components with named exports
  - Types defined near component usage
  - Props destructured in function parameters
- **Naming**:
  - Components: PascalCase 
  - Files: Component files match component name
  - CSS modules: camelCase for classes
- **State Management**: Mix of React hooks, Jotai atoms, and nanostores
- **Formatting**: 2-space indentation
- **Error Handling**: Use early returns with conditionals

# Styling: Tailwind + Design System Tokens

We're gradually migrating from BEM CSS to Tailwind. Inter is the default body font (`--font-sans`).

## Design System Tokens (`--ds-*`)
Defined in `@theme` block in `/styles/index.css`. Use these for consistency:

**Fonts** (use as `font-ds-*`):
- `font-ds-mono` - Berkeley Mono
- `font-ds-serif` - Discordia
- `font-ds-segm7` / `font-ds-segm14` - DSEG display fonts

**Text sizes** (use as `text-ds-*`):
- `text-ds-xs` (13px), `text-ds-sm` (15px), `text-ds-base` (17px), `text-ds-md` (18px)
- Prefer standard Tailwind sizes (`text-sm`, `text-base`) when close enough

**Colors** (use as `bg-ds-*`, `text-ds-*`, `border-ds-*`):
- Gray: `ds-gray-50` through `ds-gray-900` (includes `ds-gray-150`)
- Accent: `ds-accent-200` through `ds-accent-700`, `ds-accent`

## Guidelines
- Prefer Tailwind's standard sizes/spacing over arbitrary values `[...]`
- Use DS color tokens for consistency with existing palette
- Mobile-first: base styles for mobile, `sm:` (640px), `md:` (768px), `lg:` (1024px) for larger