---
name: publish-blog
description: Convert a markdown blog draft into an MDX blog post with referral links and create a PR
disable-model-invocation: true
---

# Publish Blog Post

Convert a markdown blog draft into a fully formatted MDX blog post with referral links, then create a PR.

## Step 1: Find the blog draft

Blog drafts live locally in the Obsidian vault at `/Users/irtiza/Notes/Business/Blogs/`, organized in subfolders (e.g. `Travel/`, `Productivity/`, `Field Notes/`, `Soft Dev/`, `Sunday Bytes/`, `Substack Notes/`). Drafts are plain `.md` files with no frontmatter. Do not use Google Drive.

If `$ARGUMENTS` is provided, treat it as a draft title or path and locate that specific file. Otherwise, pull the most recently modified draft:

```bash
cd /Users/irtiza/Notes/Business/Blogs && find . -type f -name '*.md' -not -path '*/.obsidian/*' -exec stat -f '%Sm %N' -t '%Y-%m-%d %H:%M' {} + | sort -r | head -15
```

Pick the top result. `Substack Notes/` entries are short notes, not blog posts; skip them unless asked.

## Step 2: Confirm the file

Show the user the draft title, its path, and its modified time, and ask them to confirm it's the correct blog post before proceeding. Do NOT continue until confirmed.

## Step 3: Read the draft and referral links

Read both:
- The draft markdown file from Step 1
- `lib/referralLinks.js` — the centralized referral links directory

## Step 4: Identify referral-eligible mentions

Scan the blog post content for:

**Credit card names** — Cross-reference against keys in `lib/referralLinks.js`. Common mappings:
- American Express Gold → `amexGold`
- American Express Blue Business Plus → `amexBlueBusinessPlus`
- American Express Business Gold → `amexBusinessGold`
- American Express Business Platinum → `amexBusinessPlatinum`
- American Express Delta Gold → `amexDeltaGold`
- American Express Delta Platinum Business → `amexDeltaPlatinumBusiness`
- American Express Hilton Surpass → `amexHiltonSurpass`
- American Express Hilton Honors → `amexHiltonHonors`
- American Express Hilton Aspire → `amexHiltonAspire`
- Amazon Business Prime (Amex) → `amexAmazonBusinessPrime`
- Capital One Venture X → `capitalOneVentureX`
- Capital One Savor Rewards / Savor One → `capitalOneSavorRewards`
- Chase Sapphire Preferred → `chaseSapphirePreferred`
- Chase Sapphire Reserve → `chaseSapphireReserve`
- Chase Freedom Flex → `chaseFreedomFlex`
- Chase Freedom Unlimited → `chaseFreedomUnlimited`
- Chase IHG Premier → `chaseIHGPremier`
- Chase Ink Business Cash → `chaseInkBusinessCash`
- Chase World of Hyatt → `chaseWorldOfHyatt`
- Chase Prime Visa / Chase Amazon → `chasePrimeVisa`
- Citi Strata Premier → `citiStrataPremier`
- Citi Strata Elite → `citiStrataElite`
- Citi Custom Cash → `citiCustomCash`
- Citi Double Cash → `citiDoubleCash`
- Bilt Palladium → `biltPalladium`
- Bilt Mastercard (legacy) → `biltMastercard`
- Wells Fargo Autograph → `wellsFargoAutograph`
- Wells Fargo Autograph Journey / Premier Autograph → `wellsFargoAutographJourney`
- Bank of America Air France → `bankOfAmericaAirFrance`
- Rakuten American Express / Rakuten Card → `rakutenAmex`
- Rakuten shopping portal → `rakutenPortal`

**Non-card items that may have referral links** — software, apps, shopping portals, bank accounts, VPNs, online services (e.g., Rakuten, Chime, SoFi, Savewise). Ask the user if they have referral links for any of these.

## Step 5: Ask the user

Ask the user:
1. **Category**: `credit-cards` or `programming`
2. **Topic**: ask whether it belongs in a topic section, e.g. `card-strategy` (adds a `topic` frontmatter field, as used by the "What's In My Wallet" posts)
3. **Missing referral links**: For any credit card or service mentioned in the post that is NOT in `lib/referralLinks.js`, ask the user to provide the referral URL
4. **Post date**: Confirm the publication date (default to today's date)

## Step 6: Prepare the git branch

```bash
git checkout main
git pull origin main
git checkout -b blog/<slugified-title>
```

The slug should be a kebab-case version of the title, e.g., `how-i-earned-125k-points-from-shopping-portals`.

## Step 7: Update referral links

If the user provided new referral links, add them to `lib/referralLinks.js`:
- Add new entries in the appropriate section (by card issuer, or under "Other Referral Links" for non-card items)
- Update the "Last Updated" date comment at the top of the file
- Use camelCase keys that match the naming convention of existing entries

## Step 8: Create the MDX file

Create `posts/<slug>.mdx` with:

**Frontmatter** (follow exact format of existing posts):
```yaml
---
title: <Title from the blog post>
date: "<Month DD, YYYY>"
description: <Brief 1-sentence description for card preview>
tags: ["<category>"]
topic: "<topic>"   # optional, e.g. "card-strategy"; omit if none
isPopular: false
seoTitle: <SEO-optimized title, can be longer than main title>
seoDescription: <SEO-optimized description with relevant keywords>
---
```

**Content transformations:**
- Clean up Obsidian draft artifacts: `---` horizontal rules between sections (drop them; headings suffice), trailing blank lines, trailing spaces, stray indented bullets (flatten to `- `), and inconsistent heading levels (normalize to `##` for top-level sections and `###` for sub-sections)
- Obsidian-specific syntax (`[[wikilinks]]`, `![[embeds]]`, callouts) does not render in MDX; flag and convert or remove it
- Drop a redundant leading `# Title` line in the body if the doc repeats the title (it's already in frontmatter)
- Wrap all credit card names with `<ReferralLink card="keyName">Card Display Name</ReferralLink>`
- Wrap non-card referral items (Rakuten, Chime, SoFi, etc.) with `<ReferralLink>` using their key
- For non-referral URLs, use standard markdown links `[text](url)`
- Items without any link should remain as plain text
- Fix any obvious typos or inconsistencies and flag them to the user
- Link EVERY mention of a card — prose, lists, every table row, and short forms (e.g. "Hilton Aspire" for "AMEX Hilton Aspire")
- Never add links inside headings or subheadings (`##`, `###`, …)
- Don't link non-card names: the airline itself ("Air France"), program features ("Bilt Cash", "Point Accelerator"), or frontmatter fields

## Markdown tables

Tables render via `remark-gfm` (enabled in `pages/blog/[slug].js`) with Chakra `Table` components. Standard GFM pipe tables work as-is. Tips:
- Use `<br />` (self-closing) for line breaks inside cells, never `<br>`; MDX fails on unclosed tags.
- Keep a header row and the `| --- |` separator row, with a blank line before and after the table.
- Add units to numeric cells consistently (`5.2x`, not `5.2`).
- Cells can contain `<ReferralLink>`, inline code and links, but keep tables compact; wide tables scroll horizontally on mobile.
- Avoid a literal `|` inside a cell (escape as `\|`) and bare `{`/`}` or `<` characters, which MDX parses as expressions/JSX.
- If a table shows up as one run-on paragraph of pipes, `remark-gfm` is not being applied; check the `serialize` call's `mdxOptions.remarkPlugins`.

## Step 9: Build and verify

Do NOT run `npm run build` while the user's dev server is running on port 3000: it clobbers `.next` and 500s their server. Instead, ask the user to confirm the post compiles and renders on their dev server (a reload of `/blog/<slug>` is the compile check). Only run a build if the user says no dev server is running.

## Step 10: Commit changes

Stage and commit the modified/new files:
```bash
git add lib/referralLinks.js posts/<slug>.mdx
git commit -m "Add <title> blog post"
```

## Step 11: User visual check

Tell the user:
> The blog post has been created. Please review the post at `/blog/<slug>` on your dev server to verify everything looks correct, including tables. Let me know when you're happy with it and I'll push and create the PR.

Wait for the user's confirmation before proceeding.

## Step 12: Push and create PR

After user confirms, first check the branch's PR isn't already merged (`gh pr view --json state`); if it is, put new commits on a fresh branch off `main` instead of pushing to the merged one.
```bash
git push -u origin blog/<slug>
gh pr create --title "Add <title> blog post" --body "..."
```

If `gh` is not available, provide the GitHub URL for creating the PR manually.
