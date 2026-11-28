(function () {
  const api = window.FpsPluginAPI;
  if (!api) return;

  const MODES = {
    fps_per_rub: 'Макс. FPS за рубль (максимум кадров на каждый вложенный рубль)',
    balanced: 'Сбалансированный (ровный уровень деталей и комфорта)',
    quality: 'Качественный (упор на надёжный БП, плату, накопитель и ресурс)',
    gpu_focus: 'Упор в видеокарту (максимальный графический чип в рамках бюджета)',
    cpu_focus: 'Упор в процессор (сильный проц под высокие частоты/соревновательные игры)',
    quiet_cold: 'Тихий и холодный (хорошее охлаждение, продув и акустический комфорт)'
  };

  const RES_DESC = {
    '1080p': 'Full HD (1080p)',
    '1440p': '2K Quad HD (1440p)',
    '2160p': '4K Ultra HD (2160p)'
  };

  function buildPrompt() {
    const ctx = api.getState() || {};
    const rawBudget = Number(document.getElementById('budgetInput')?.value || ctx.budget || 120000);
    const activeModeKey = document.querySelector('#modeGroup .chip.active')?.dataset.val || ctx.mode || 'fps_per_rub';
    const activeRamKey = document.querySelector('#ramGroup .chip.active')?.dataset.val || ctx.ramPref || 'auto';
    const activeResKey = document.querySelector('#resGroup .chip.active')?.dataset.val || ctx.res || '1080p';

    const modeDesc = MODES[activeModeKey] || activeModeKey;
    const ramDesc =
      activeRamKey === 'auto'
        ? 'Авто (пусть конфигуратор выберет наиболее выгодный вариант между DDR4 и DDR5)'
        : `Строго ${activeRamKey}`;
    const resDesc = RES_DESC[activeResKey] || activeResKey;

    const lines = [
      'Привет! Я подобрал конфигурацию игрового ПК в своём конфигураторе «FPS / РУБЛЬ» под конкретные фильтры и задачи.',
      'Разбери эту сборку подробно как эксперт по железу: оцените баланс, проверь на переплаты/слабые места и предложи конкретные замены.',
      '',
      '=== МОИ ВЫБРАННЫЕ ПАРАМЕТРЫ И ЦЕЛИ ===',
      `• Бюджет: ${rawBudget.toLocaleString('ru-RU')} ₽`,
      `• Режим и приоритет: ${modeDesc}`,
      `• Память: ${ramDesc}`,
      `• Целевое разрешение: ${resDesc}`,
      '• Правила закупки: CPU и GPU — строго крупные магазины (DNS, Ситилинк, М.Видео, Эльдорадо); ОЗУ и материнская плата — приоритет магазины; БП, SSD, кулер и корпус — можно и в магазинах, и на маркетплейсах (Ozon, WB, Яндекс.Маркет).'
    ];

    const b = ctx.best;
    if (b) {
      const diff = rawBudget - b.total;
      lines.push(
        '',
        '=== ТЕКУЩАЯ СБОРКА ПОД МОИ ФИЛЬТРЫ ===',
        `• Видеокарта: ${b.gpu.name} — ${b.gpu.price.toLocaleString('ru-RU')} ₽ (норма за 3 мес: ~${b.gpu.avg3m.toLocaleString('ru-RU')} ₽ | ${b.gpu.store})`,
        `• Процессор: ${b.cpu.name} — ${b.cpu.price.toLocaleString('ru-RU')} ₽ (норма за 3 мес: ~${b.cpu.avg3m.toLocaleString('ru-RU')} ₽ | ${b.cpu.store})`,
        `• Материнская плата: ${b.mobo.name} — ${b.mobo.price.toLocaleString('ru-RU')} ₽ (норма за 3 мес: ~${b.mobo.avg3m.toLocaleString('ru-RU')} ₽ | ${b.mobo.store})`,
        `• Оперативная память: ${b.ram.name} — ${b.ram.price.toLocaleString('ru-RU')} ₽ (норма за 3 мес: ~${b.ram.avg3m.toLocaleString('ru-RU')} ₽ | ${b.ram.store})`,
        `• Блок питания: ${b.psu.name} — ${b.psu.price.toLocaleString('ru-RU')} ₽ (норма за 3 мес: ~${b.psu.avg3m.toLocaleString('ru-RU')} ₽ | ${b.psu.store})`,
        `• SSD накопитель: ${b.ssd.name} — ${b.ssd.price.toLocaleString('ru-RU')} ₽ (норма за 3 мес: ~${b.ssd.avg3m.toLocaleString('ru-RU')} ₽ | ${b.ssd.store})`,
        `• Кулер процессора: ${b.cooler.name} — ${b.cooler.price.toLocaleString('ru-RU')} ₽ (норма за 3 мес: ~${b.cooler.avg3m.toLocaleString('ru-RU')} ₽ | ${b.cooler.store})`,
        `• Корпус: ${b.kase.name} — ${b.kase.price.toLocaleString('ru-RU')} ₽ (норма за 3 мес: ~${b.kase.avg3m.toLocaleString('ru-RU')} ₽ | ${b.kase.store})`,
        '',
        '=== ПОКАЗАТЕЛИ СБОРКИ ===',
        `• Итоговая стоимость: ${b.total.toLocaleString('ru-RU')} ₽ (остаток от бюджета: ${diff.toLocaleString('ru-RU')} ₽)`,
        `• Ориентир FPS (ультра, ${resDesc}): ~${b.fps} FPS`,
        `• Эффективность (цена за 1 FPS): ~${Math.round(b.rubPerFps).toLocaleString('ru-RU')} ₽/FPS`,
        `• Платформа и баланс: ${b.cpu.socket} / ${b.cpu.ram} — ${b.balance}`
      );
    } else {
      lines.push(
        '',
        '=== СТАТУС ПОДБОРА ===',
        `В бюджет ${rawBudget.toLocaleString('ru-RU')} ₽ с фильтром «${ramDesc}» и режимом «${activeModeKey}» готовая сборка не поместилась.`,
        'Подскажи, как лучше пересобрать под этот бюджет и цели (где можно ужать без потери смысла или что поменять).'
      );
    }

    lines.push(
      '',
      '=== ЧТО Я ХОЧУ УЗНАТЬ У ТЕБЯ ===',
      '1. Подробно разбери связку под мои выбранные фильтры и разрешение: всё ли хорошо или есть узкие места?',
      '2. Есть ли детали, за которые сейчас идёт переплата выше 3-месячной нормы, или более удачные аналоги в тех же магазинах/маркетплейсах?',
      '3. Какие точечные замены дадут наибольший прирост или надёжность в рамках бюджета?'
    );

    return lines.join('\n');
  }

  function openModal() {
    let modal = document.getElementById('pluginAiModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'pluginAiModal';
      modal.style.cssText = 'position:fixed;inset:0;background:rgba(4,6,12,0.82);backdrop-filter:blur(6px);z-index:300;display:flex;align-items:center;justify-content:center;padding:14px;';
      modal.innerHTML = `
        <div style="width:100%;max-width:720px;background:#141926;border:1px solid rgba(148,163,184,0.2);border-radius:16px;padding:16px;color:#f8fafc;max-height:88vh;display:flex;flex-direction:column;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong>🤖 Запрос для нейросети (по твоим фильтрам)</strong>
            <button id="closeAiPluginBtn" style="background:#0d111b;border:1px solid rgba(148,163,184,0.2);color:#fff;padding:6px 10px;border-radius:8px;cursor:pointer;">✕</button>
          </div>
          <textarea id="aiPluginArea" readonly style="width:100%;min-height:290px;background:#0c0f18;border:1px solid rgba(148,163,184,0.2);color:#f8fafc;border-radius:10px;padding:11px;font-size:12px;line-height:1.45;font-family:monospace;resize:vertical;"></textarea>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:10px;">
            <span id="aiCopyMsg" style="font-size:12px;color:#00e676;"></span>
            <button id="copyAiPluginBtn" style="background:#00e676;color:#041d10;border:none;padding:10px 16px;border-radius:10px;font-weight:800;cursor:pointer;">📋 Скопировать промпт</button>
          </div>
        </div>
      `;
      document.body.appendChild(modal);

      modal.querySelector('#closeAiPluginBtn').onclick = () => modal.remove();
      modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
      modal.querySelector('#copyAiPluginBtn').onclick = async () => {
        const ta = modal.querySelector('#aiPluginArea');
        const msg = modal.querySelector('#aiCopyMsg');
        try {
          await navigator.clipboard.writeText(ta.value);
          msg.textContent = '✓ Скопировано!';
        } catch (_) {
          ta.focus();
          ta.select();
          document.execCommand('copy');
          msg.textContent = '✓ Выделено и скопировано!';
        }
      };
    }
    modal.querySelector('#aiPluginArea').value = buildPrompt();
    modal.querySelector('#aiCopyMsg').textContent = '';
  }

  api.addTopButton('🤖 Запрос для ИИ', openModal);
})();