import { loadConfig } from './config.js';
import { ContextIndexer } from './context-indexer.js';
import { OpenApiIndex } from './openapi.js';
import { VectorIndex } from './vector-index.js';

async function main(): Promise<void> {
  const start = Date.now();
  const config = loadConfig();
  const openApi = new OpenApiIndex(config.swaggerPath);
  const contextIndex = new ContextIndexer(
    config.crmSrcPath,
    config.appSrcPath,
    config.generatedIndexPath,
    openApi.getAllPaths(),
  );
  const vectorIndex = new VectorIndex(config.generatedVectorsPath, config.embeddingModel);

  console.error(`[build-vectors] Embedding ${openApi.getAllOperations().length} operations with ${config.embeddingModel}...`);
  const stats = await vectorIndex.rebuild(openApi.getAllOperations(), contextIndex);
  const elapsedMs = Date.now() - start;
  console.log(JSON.stringify({ ...stats, elapsedMs }, null, 2));
}

main().catch((err) => {
  console.error('[build-vectors] Error:', err);
  process.exit(1);
});
