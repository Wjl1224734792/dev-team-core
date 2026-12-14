// 发布同步：把 .zcode-plugin/plugin.json 的版本号同步到市场根清单 marketplace.json。
// 由 .git/hooks/post-commit 自动调用；也可手动运行：node scripts/publish-sync.mjs
// 市场清单（E:/CodeStore/plugins/marketplace.json）不在本 git 仓库内，改完无需提交。
// 宿主「检查更新」读的是市场清单的 version——不同步就会出现「源码更新了但宿主看不到」。
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const pkgPath = join(repoRoot, '.zcode-plugin', 'plugin.json');
const marketPath = join(repoRoot, '..', 'marketplace.json');

const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
if (!pkg.version) {
  console.error('[publish-sync] plugin.json 缺少 version 字段，跳过');
  process.exit(0);
}

let market;
try {
  market = JSON.parse(readFileSync(marketPath, 'utf8'));
} catch (err) {
  console.error(`[publish-sync] 读不到市场清单 ${marketPath}：${err.message}`);
  process.exit(0);
}

const entry = (market.plugins || []).find((p) => p.name === 'dev-team-core');
if (!entry) {
  console.error('[publish-sync] marketplace.json 里没有 dev-team-core 条目，跳过');
  process.exit(0);
}

if (entry.version === pkg.version) {
  console.log(`[publish-sync] 版本一致（${pkg.version}），无需同步`);
  process.exit(0);
}

const from = entry.version;
entry.version = pkg.version;
writeFileSync(marketPath, JSON.stringify(market, null, 2) + '\n');
console.log(`[publish-sync] marketplace.json：${from} -> ${pkg.version}`);
