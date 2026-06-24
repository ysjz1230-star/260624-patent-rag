import express from "express";

const app = express();
app.use(express.json());

async function loadHandler(name: string) {
  const mod = await import(`../api/${name}.js`);
  return mod.default;
}

const routes = ["chat", "rag-query", "search-patents", "search-trademarks"];

for (const route of routes) {
  app.post(`/api/${route}`, async (req, res) => {
    const handler = await loadHandler(route);
    await handler(req, res);
  });
}

const PORT = parseInt(process.env.PORT || "3001", 10);
app.listen(PORT, () => {
  console.log(`API dev server running on http://localhost:${PORT}`);
});
