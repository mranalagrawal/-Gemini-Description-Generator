# Gemini Description Generator

## Setup

1. Add environment variables:
   - SHOPIFY_API_KEY
   - SHOPIFY_API_SECRET
   - SHOPIFY_APP_URL
   - SCOPES=read_products,write_products
   - GEMINI_API_KEY

2. Run:
   npm install
   npm run dev

## Updating Prompt Template

Modify:
app/services/gemini.server.ts

Edit the "prompt" variable inside generateDescription().

You can adjust:
- Tone handling
- SEO rules
- Bullet formatting
- CTA structure

## Error Handling

Centralized in:
app/utils/error.server.ts

Handles:
- Gemini rate limits
- Timeouts
- Empty product data
- Shopify GraphQL user errors