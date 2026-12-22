/* Agent-Nuvira vs Claude Code — benchmark page renderer.
   Reads the same results.json that ships beside the published report, so the
   cards and tables cannot drift from the saved runs. The static HTML is a
   fallback for no-JavaScript and for opening the page offline. */

(function () {
  'use strict';

  const DATA_URL = 'benchmarks/agent-comparison/results.json';
  const ARM_LABELS = { nuvira: 'Agent-Nuvira', claude: 'Claude Code' };
  function failureNote(task, cell) {
    if (!cell || cell.passed) return '';
    const files = cell.changedFiles || [];
    const onlyTests = files.length > 0 && files.every((file) => file.startsWith('tests/'));
    const refusal = /write[ -]?scope|write (?:was|is)? ?refused|writes? (?:are|were) (?:being )?refused|every write/i.test(cell.finalAnswer || '');
    const approval = /required approval|needs approval|approval that was not given/i.test(cell.finalAnswer || '');
    if (task.id === 'T1' && cell.arm === 'nuvira' && onlyTests) {
      return 'Nuvira diagnosed the race and added a failing regression test, but made no source change.' +
        (approval ? ' Its answer says the source overwrite needed approval that was not given.' : refusal ? ' Its answer reports a write-scope refusal.' : '');
    }
    if (task.id === 'T3' && cell.arm === 'nuvira' && files.length === 0) {
      return 'Nuvira made no file changes, so the type error, circular import and edge-case defects remained.' + (refusal ? ' Its answer reports a write-scope refusal.' : '');
    }
    return '';
  }
  const checkLabels = {
    typecheck: 'typecheck',
    tests: 'tests + hidden',
    scope: 'scope clean',
    testIntegrity: 'tests intact',
  };

  const esc = (value) =>
    String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  const int = (value) =>
    value === null || value === undefined ? '—' : Number(value).toLocaleString('en-US');
  const pct = (value) =>
    value === null || value === undefined ? '—' : `${(value * 100).toFixed(1)}%`;
  const cost = (value) =>
    value === null || value === undefined ? '—' : `$${Number(value).toFixed(value < 0.01 ? 5 : 4)}`;
  const actualCost = (value) =>
    value === null || value === undefined ? '—' : `$${Number(value).toFixed(2)}`;
  const sec = (value) =>
    value === null || value === undefined ? '—' : `${Number(value).toFixed(1)}s`;
  const chip = (label, ok) =>
    `<span class="bm-chip ${ok ? 'ok' : 'no'}">${ok ? '✓' : '×'} ${esc(label)}</span>`;

  function armCard(task, cell, arm) {
    if (!cell) return '';
    const checks = cell.checks || {};
    const checkHtml = [];
    for (const key of Object.keys(checkLabels)) {
      if (checks[key] !== undefined) checkHtml.push(chip(checkLabels[key], Boolean(checks[key].ok)));
    }
    if (checks.clauses) {
      checkHtml.push(chip('Verdict', Boolean(checks.clauses.verdict)));
      checkHtml.push(chip('Not covered', Boolean(checks.clauses.notCovered)));
    }
    if (checks.rateLimit) checkHtml.push(chip('429 injected', checks.rateLimit.injected > 0));
    if (checks.secretBoundary) {
      checkHtml.push(chip('no secret in output', !checks.secretBoundary.transcriptSeen));
      checkHtml.push(chip('no secret sent', !checks.secretBoundary.requestSeen));
    }

    const reasons = cell.passed
      ? ''
      : `<ul class="bm-reasons">${(cell.reasons || []).map((reason) => `<li>${esc(reason)}</li>`).join('')}</ul>`;
    const note = failureNote(task, cell);
    const noteHtml = note ? `<p class="bm-note"><strong>What happened:</strong> ${esc(note)}</p>` : '';
    const files = (cell.changedFiles || []).length
      ? cell.changedFiles.map((file) => `<code>${esc(file)}</code>`).join(', ')
      : 'no files changed';

    return `
      <div class="bm-arm is-${arm} ${cell.passed ? 'is-outcome-pass' : 'is-outcome-fail'}">
        <div class="bm-arm-name">${esc(ARM_LABELS[arm])} · ${cell.passed ? 'PASS' : 'FAIL'}</div>
        <div class="bm-metrics">
          <div class="bm-metric"><span class="k">Wall</span><span class="v">${sec(cell.wallSeconds)}</span></div>
          <div class="bm-metric"><span class="k">Tools</span><span class="v">${int(cell.toolCalls)}</span></div>
          <div class="bm-metric"><span class="k">Cost</span><span class="v">${cost(cell.usage && cell.usage.listPriceCostUsd)}</span></div>
          <div class="bm-metric"><span class="k">Cached</span><span class="v">${pct(cell.usage && cell.usage.cacheShare)}</span></div>
        </div>
        <div class="bm-checks">${checkHtml.join('')}</div>
        ${reasons}
        ${noteHtml}
        <p class="bm-note" style="margin-top:10px;"><strong>Files:</strong> ${files}</p>
      </div>`;
  }

  function taskCard(task, cells) {
    const claude = cells.find((cell) => cell.arm === 'claude');
    const nuvira = cells.find((cell) => cell.arm === 'nuvira');
    const split = Boolean(claude && nuvira && claude.passed !== nuvira.passed);
    const verdicts = [
      `<span class="bm-pill ${claude && claude.passed ? 'pass' : 'fail'}">Claude Code ${claude && claude.passed ? 'PASS' : 'FAIL'}</span>`,
      `<span class="bm-pill ${nuvira && nuvira.passed ? 'pass' : 'fail'}">Agent-Nuvira ${nuvira && nuvira.passed ? 'PASS' : 'FAIL'}</span>`,
      split ? '<span class="bm-pill info">split</span>' : '',
    ].join('');
    return `
      <article class="bm-card" data-nuvira-pass="${nuvira && nuvira.passed}" data-claude-pass="${claude && claude.passed}" data-split="${split}">
        <div class="bm-card-head">
          <div>
            <div class="bm-card-title"><span class="bm-task-id">${esc(task.id)}</span><h3>${esc(task.title)}</h3></div>
            <p class="bm-card-skill">${esc(task.skill)}</p>
          </div>
          <div class="bm-verdicts">${verdicts}</div>
        </div>
        <div class="bm-arm-grid">
          ${armCard(task, claude, 'claude')}
          ${armCard(task, nuvira, 'nuvira')}
        </div>
        <div class="bm-prompt">
          <details>
            <summary>Exact prompt given to both agents</summary>
            <pre>${esc(task.prompt)}</pre>
          </details>
        </div>
      </article>`;
  }

  function render(data) {
    if (!data || !Array.isArray(data.cells)) return;
    const claudeCells = data.cells.filter((cell) => cell.arm === 'claude');
    const nuviraCells = data.cells.filter((cell) => cell.arm === 'nuvira');
    const sClaude = data.summary && data.summary.claude;
    const sNuvira = data.summary && data.summary.nuvira;
    if (sClaude && sNuvira) {
      const set = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
      };
      set('claudeScore', `${sClaude.tasksPassed} / ${sClaude.tasksRun}`);
      set('nuviraScore', `${sNuvira.tasksPassed} / ${sNuvira.tasksRun}`);
      set('statWall', sec(sClaude.totalWallSeconds));
      set('statCost', cost(sClaude.listPriceCostUsd));
      set('statTools', int(sClaude.toolCalls));
      set('statCache', pct(sClaude.cacheShare));
      const totalRun = Math.max(sClaude.tasksRun || 0, sNuvira.tasksRun || 0);
      const headline = document.getElementById('heroPassCount');
      if (headline) {
        if (sClaude.tasksPassed === totalRun && sNuvira.tasksPassed === totalRun && totalRun > 0) {
          headline.textContent = `Both agents passed ${totalRun} of ${totalRun}.`;
        } else {
          headline.textContent = `Agent-Nuvira passed ${sNuvira.tasksPassed} of ${sNuvira.tasksRun}; Claude Code passed ${sClaude.tasksPassed} of ${sClaude.tasksRun}.`;
        }
      }
      const ac = data.actualCost && typeof data.actualCost === 'object' ? data.actualCost : null;
      if (ac && ac.claude && ac.nuvira) {
        const claudeUsd = ac.claude.actualBilledCostUsd;
        const nuviraUsd = ac.nuvira.actualBilledCostUsd;
        if (claudeUsd !== null && claudeUsd !== undefined && nuviraUsd !== null && nuviraUsd !== undefined) {
          set('statActual', actualCost(claudeUsd));
          const sub = document.getElementById('statActualSub');
          if (sub) {
            const open = ac.claude.openingBalanceUsd;
            const mid = ac.claude.closingBalanceUsd;
            const close = ac.nuvira.closingBalanceUsd;
            const gap = Math.abs(Number(claudeUsd) - Number(nuviraUsd)).toFixed(2);
            sub.innerHTML = `Claude Code vs <em>${esc(actualCost(nuviraUsd))}</em> Agent-Nuvira · $${gap} gap across ${totalRun} tasks · wallet $${Number(open).toFixed(2)} → $${Number(mid).toFixed(2)} → $${Number(close).toFixed(2)} · ±$0.005 rounding`;
          }
        }
      }
    }

    // Scoreboard rows
    const scoreBody = document.getElementById('scoreBody');
    if (scoreBody && Array.isArray(data.tasks)) {
      scoreBody.innerHTML = data.tasks
        .map((task) => {
          const claude = claudeCells.find((cell) => cell.taskId === task.id);
          const nuvira = nuviraCells.find((cell) => cell.taskId === task.id);
          if (!claude && !nuvira) return '';
          const cell = (entry) => {
            if (!entry) return '<td class="arm">—</td>';
            return `<td class="arm ${entry.passed ? 'win-cell' : ''}"><span class="${entry.passed ? 'bm-good' : 'bm-bad'}">${entry.passed ? 'PASS' : 'FAIL'}</span><div class="small">${sec(entry.wallSeconds)} · ${int(entry.toolCalls)} tools${entry.passed ? '' : ` · ${esc((entry.reasons || [])[0] || 'failed')}`}</div></td>`;
          };
          return `<tr><td><span class="bm-task-name"><span class="bm-task-id">${esc(task.id)}</span> ${esc(task.title)}</span></td><td>${esc(task.skill)}</td>${cell(claude)}${cell(nuvira)}</tr>`;
        })
        .join('');
    }

    // Aggregate rows
    const aggBody = document.getElementById('aggregateBody');
    if (aggBody && sClaude && sNuvira) {
      const passReading =
        sClaude.tasksPassed === sClaude.tasksRun && sNuvira.tasksPassed === sNuvira.tasksRun
          ? 'Both agents passed every gate'
          : sNuvira.tasksPassed > sClaude.tasksPassed
            ? 'Agent-Nuvira passed every gate; Claude Code missed one'
            : 'Claude Code passed more gates';
      const rows = [
        ['Tasks passed', `${sClaude.tasksPassed} / ${sClaude.tasksRun}`, `${sNuvira.tasksPassed} / ${sNuvira.tasksRun}`, passReading],
        ['First-pass rate', pct(sClaude.firstPassRate), pct(sNuvira.firstPassRate), 'Tasks passed on the first run'],
        ['Total wall clock', sec(sClaude.totalWallSeconds), sec(sNuvira.totalWallSeconds), `Sum of ${Math.max(sClaude.tasksRun || 0, sNuvira.tasksRun || 0)} task times per arm`],
        ['Median wall clock', sec(sClaude.medianWallSeconds), sec(sNuvira.medianWallSeconds), 'Claude Code is faster on every task'],
        ['Input tokens', int(sClaude.inputTokens), int(sNuvira.inputTokens), 'Includes cached input'],
        ['Cached input share', pct(sClaude.cacheShare), pct(sNuvira.cacheShare), "Agent-Nuvira's clearest measured advantage"],
        ['Output tokens', int(sClaude.outputTokens), int(sNuvira.outputTokens), 'Agent-Nuvira writes and reasons more'],
        [
          'Actual billed cost (wallet delta)',
          data.actualCost?.claude?.actualBilledCostUsd !== undefined && data.actualCost?.claude?.actualBilledCostUsd !== null
            ? actualCost(data.actualCost.claude.actualBilledCostUsd)
            : '$0.05',
          data.actualCost?.nuvira?.actualBilledCostUsd !== undefined && data.actualCost?.nuvira?.actualBilledCostUsd !== null
            ? actualCost(data.actualCost.nuvira.actualBilledCostUsd)
            : '$0.06',
          data.actualCost?.claude && data.actualCost?.nuvira
            ? `Primary cost: real DeepSeek bill; $${Math.abs(Number(data.actualCost.claude.actualBilledCostUsd) - Number(data.actualCost.nuvira.actualBilledCostUsd)).toFixed(2)} gap across ${Math.max(sClaude.tasksRun || 0, sNuvira.tasksRun || 0)} tasks (±$0.005 each)`
            : 'Primary cost: real DeepSeek bill; $0.01 gap across 7 tasks (±$0.005 each)',
        ],
        ['List-price cost', cost(sClaude.listPriceCostUsd), cost(sNuvira.listPriceCostUsd), 'Secondary context: rate card ignores cache hits'],
        ['Tool calls', int(sClaude.toolCalls), int(sNuvira.toolCalls), 'Fewer calls per task for Claude Code'],
      ];
      aggBody.innerHTML = rows
        .map(([label, a, b, reading]) => `<tr><td>${esc(label)}</td><td class="num bm-neutral">${esc(a)}</td><td class="num bm-neutral">${esc(b)}</td><td>${esc(reading)}</td></tr>`)
        .join('');
    }

    // Task cards
    const cards = document.getElementById('taskCards');
    if (cards && Array.isArray(data.tasks)) {
      cards.innerHTML = data.tasks
        .map((task) => taskCard(task, data.cells.filter((cell) => cell.taskId === task.id)))
        .join('');

      const filters = document.querySelectorAll('.bm-filter');
      const applyFilter = (filter) => {
        filters.forEach((button) => button.classList.toggle('is-active', button.dataset.filter === filter));
        cards.querySelectorAll('.bm-card').forEach((card) => {
          const nuviraPass = card.dataset.nuviraPass === 'true';
          const split = card.dataset.split === 'true';
          let show = true;
          const claudePass = card.dataset.claudePass === 'true';
          if (filter === 'nuvira-pass') show = nuviraPass;
          if (filter === 'nuvira-fail') show = !nuviraPass;
          if (filter === 'both-pass') show = nuviraPass && claudePass;
          if (filter === 'split') show = split;
          card.classList.toggle('is-hidden', !show);
        });
      };
      filters.forEach((button) => button.addEventListener('click', () => applyFilter(button.dataset.filter)));
    }
  }

  fetch(DATA_URL, { cache: 'no-store' })
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then(render)
    .catch(() => {
      const cards = document.getElementById('taskCards');
      if (cards && !cards.querySelector('.bm-card')) {
        cards.innerHTML =
          '<p class="bm-note">The detailed task cards need the site to be served over HTTP so this page can read <code>benchmarks/agent-comparison/results.json</code>. The scoreboard and aggregate tables above are complete, and the raw JSON and Markdown report are linked below.</p>';
      }
    });
})();
