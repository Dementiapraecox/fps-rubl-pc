import fs from 'node:fs/promises';
import path from 'node:path';

const PRICES_PATH = path.resolve('prices.json');

async function main() {
  const raw = await fs.readFile(PRICES_PATH, 'utf8');
  const data = JSON.parse(raw);

  const sourceUrl = process.env.PRICES_SOURCE_URL;
  if (sourceUrl) {
    const res = await fetch(sourceUrl);
    if (!res.ok) {
      throw new Error(`Не удалось загрузить прайс: ${res.status}`);
    }
    const incoming = await res.json();

    for (const [category, items] of Object.entries(data)) {
      if (!Array.isArray(items) || !Array.isArray(incoming?.[category])) continue;
      const incomingMap = new Map(incoming[category].map((item) => [item.id, item]));

      for (const item of items) {
        const fresh = incomingMap.get(item.id);
        if (fresh && typeof fresh.price === 'number' && Number.isFinite(fresh.price) && fresh.price > 0) {
          item.price = Math.round(fresh.price);
        }
      }
    }
  }

  const output = {
    ...data,
    updatedAt: new Date().toISOString()
  };

  await fs.writeFile(PRICES_PATH, JSON.stringify(output, null, 2) + '\n', 'utf8');
  console.log('Файл prices.json успешно проверен и обновлён.');
}

main().catch((err) => {
  console.error('Ошибка обновления цен:', err);
  process.exit(1);
});
