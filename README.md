
  # FenixSites Agency Website

  This is a code bundle for FenixSites Agency Website. The original project is available at https://www.figma.com/design/2qMEw9sXD4pZMEtgcjywJk/FenixSites-Agency-Website.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.

  The sitemap URL is available at `https://fenixsites.co.za/sitemap.xml` for submission to Google Search Console.
  

### Fenix assistant

Set `GROQ_API_KEY` as a server-side Production environment variable in Vercel (never a `VITE_` variable). Optionally set `GROQ_MODEL` to a supported Groq model. Redeploy after changing environment variables. The public assistant falls back to the local service guide if the provider is unavailable. Run `node scripts/test-chat.mjs` for mocked API and fallback checks.
