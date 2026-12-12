/* Deterministic, testable AngolOn V2 routing and scoring engine. */
const ANGOLON_ENGINE = (() => {
  "use strict";

  const LEVELS = Object.freeze(["A1", "A2", "B1", "B2", "C1", "C2"]);
  const SECURE = 0.8;
  const C2_SECURE = 0.85;

  function hashString(value) {
    let hash = 2166136261;
    for (const char of String(value)) {
      hash ^= char.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function rngFrom(seed) {
    let value = hashString(seed) || 1;
    return () => {
      value += 0x6d2b79f5;
      let out = value;
      out = Math.imul(out ^ (out >>> 15), out | 1);
      out ^= out + Math.imul(out ^ (out >>> 7), out | 61);
      return ((out ^ (out >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(values, seed) {
    const out = [...values];
    const random = rngFrom(seed);
    for (let index = out.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [out[index], out[swapIndex]] = [out[swapIndex], out[index]];
    }
    return out;
  }

  function buildOptionOrders(items, seed, existing = {}) {
    const orders = { ...existing };
    const primaryCorrectCounts = [0, 0, 0, 0];
    items.forEach((item, itemIndex) => {
      if (orders[item.id]) return;
      const optionIds = shuffle(item.options.map(option => option.id), `${seed}:${item.id}:options`);
      const primaryCorrectId = item.options.find(option => option.score === 1).id;
      const primaryIndex = optionIds.indexOf(primaryCorrectId);
      const minimum = Math.min(...primaryCorrectCounts);
      const leastUsed = primaryCorrectCounts.map((count, index) => count === minimum ? index : -1).filter(index => index >= 0);
      const targetChoices = shuffle(leastUsed, `${seed}:${item.id}:${itemIndex}:balance`);
      const targetIndex = targetChoices[0];
      [optionIds[primaryIndex], optionIds[targetIndex]] = [optionIds[targetIndex], optionIds[primaryIndex]];
      primaryCorrectCounts[targetIndex] += 1;
      orders[item.id] = optionIds;
    });
    return orders;
  }

  function presentedOptions(item, optionOrders) {
    const order = optionOrders[item.id];
    if (!order || order.length !== item.options.length) throw new Error(`Missing presentation order for ${item.id}`);
    return order.map((id, index) => {
      const option = item.options.find(candidate => candidate.id === id);
      if (!option) throw new Error(`Unknown option ${id} for ${item.id}`);
      return { ...option, displayLabel: String.fromCharCode(65 + index) };
    });
  }

  function validateItem(item, audioCatalog) {
    const required = ["id", "stage", "band", "section", "functionalCluster", "stimulusType", "stimulusText", "prompt", "interactionType", "options", "feedbackCorrect", "feedbackIncorrect", "sourceReference"];
    for (const field of required) {
      if (item[field] === undefined || item[field] === null || item[field] === "") throw new Error(`CONTENT DATA ERROR: ${item.id || "unknown"} is missing ${field}`);
    }
    if (!LEVELS.includes(item.band)) throw new Error(`CONTENT DATA ERROR: invalid band on ${item.id}`);
    if (!["Reading", "Listening"].includes(item.section)) throw new Error(`CONTENT DATA ERROR: invalid section on ${item.id}`);
    if (!Array.isArray(item.options) || item.options.length !== 4) throw new Error(`CONTENT DATA ERROR: ${item.id} requires four explicit authored options`);
    const optionIds = new Set();
    for (const option of item.options) {
      if (!option.id || !option.text || ![0, 0.5, 1].includes(option.score) || !option.classification || !option.diagnosticRationale) {
        throw new Error(`CONTENT DATA ERROR: incomplete authored option on ${item.id}`);
      }
      if (optionIds.has(option.id)) throw new Error(`CONTENT DATA ERROR: duplicate option ID on ${item.id}`);
      optionIds.add(option.id);
    }
    if (!item.options.some(option => option.score === 1)) throw new Error(`CONTENT DATA ERROR: ${item.id} has no full-credit answer`);
    if (item.section === "Listening") {
      if (!item.audioAsset || item.audioReady !== true || !audioCatalog[item.audioAsset]) throw new Error(`CONTENT DATA ERROR: usable listening audio is missing for ${item.id}`);
      if (!item.audioQA) throw new Error(`CONTENT DATA ERROR: audio QA record is missing for ${item.id}`);
    }
    if (item.imageAssets?.length) {
      if (item.imageAssets.length !== 4 || item.options.some(option => !option.imageAsset)) throw new Error(`CONTENT DATA ERROR: incomplete visual slots on ${item.id}`);
    }
    return true;
  }

  function validateRuntime(items, audioCatalog) {
    const ids = new Set();
    for (const item of items) {
      validateItem(item, audioCatalog);
      if (ids.has(item.id)) throw new Error(`CONTENT DATA ERROR: duplicate item ID ${item.id}`);
      ids.add(item.id);
    }
    return true;
  }

  function scoreOption(item, optionId) {
    const option = item.options.find(candidate => candidate.id === optionId);
    if (!option) throw new Error(`Unknown option ${optionId} for ${item.id}`);
    return Number(option.score);
  }

  function recordFirstResponse(records, item, optionId, stage, now = Date.now()) {
    if (records[item.id]) return records[item.id];
    const option = item.options.find(candidate => candidate.id === optionId);
    if (!option) throw new Error(`Unknown option ${optionId} for ${item.id}`);
    const record = Object.freeze({
      itemId: item.id,
      optionId,
      score: scoreOption(item, optionId),
      section: item.section,
      band: item.band,
      stage,
      functionalCluster: item.functionalCluster,
      advancedConstruct: item.advancedConstruct || item.functionalCluster,
      stimulusKey: item.audioGroup || item.alternateFormGroup || item.id,
      scenarioKey: item.scenarioKey || null,
      evidenceEligible: item.section !== "Listening" || item.audioReady === true,
      firstSubmittedAt: now
    });
    records[item.id] = record;
    return record;
  }

  function gatewayRoute(answerRecords, startIndex = 0) {
    const byId = Object.fromEntries(Object.values(answerRecords).map(record => [record.itemId, record]));
    const scoreAt = index => byId[GATEWAY_ITEMS_RUNTIME[index]?.id]?.score || 0;
    const foundation = scoreAt(0) + scoreAt(1) + scoreAt(2);
    const independent = scoreAt(3) + scoreAt(4) + scoreAt(5);
    const advanced = scoreAt(6) + scoreAt(7);

    if (startIndex >= 7) return scoreAt(7) >= 0.5 ? "ADVANCED" : "B2";
    if (startIndex >= 6) return scoreAt(6) === 1 && scoreAt(7) >= 0.5 ? "ADVANCED" : "B2";
    if (scoreAt(5) === 1 && scoreAt(6) === 1 && advanced >= 1.5) return "ADVANCED";
    if (independent >= 2) return scoreAt(5) < 1 && scoreAt(3) + scoreAt(4) >= 2 ? "B1" : "B2";
    if (startIndex >= 3) return "A2";
    if (startIndex >= 2) return "A2";
    if (foundation >= 2) return "A2";
    return "A1";
  }

  const QUICK_PLAN = Object.freeze({
    A1: { A1: [3, 3], A2: [3, 3] },
    A2: { A1: [1, 1], A2: [3, 3], B1: [2, 2] },
    B1: { A2: [1, 1], B1: [3, 3], B2: [2, 2] },
    B2: { B1: [1, 1], B2: [3, 3], C1: [2, 2] },
    ADVANCED: { B2: [2, 2], C1: [2, 2], C2: [2, 2] }
  });

  const FULL_PLAN = Object.freeze({
    A1: { A1: [4, 4], A2: [5, 5] },
    A2: { A1: [1, 1], A2: [4, 4], B1: [4, 4] },
    B1: { A2: [2, 2], B1: [4, 4], B2: [3, 3] },
    B2: { B1: [3, 3], B2: [4, 4], C1: [2, 2] },
    ADVANCED: { B2: [4, 4], C1: [2, 2], C2: [3, 3] }
  });

  function selectFromPlan(pool, plan, seed, excludedIds = new Set(), seenScenarioKeys = new Set()) {
    const selected = [];
    const selectedIds = new Set(excludedIds);
    const scenarios = new Set(seenScenarioKeys);
    for (const band of LEVELS) {
      if (!plan[band]) continue;
      for (const [section, count] of [["Reading", plan[band][0]], ["Listening", plan[band][1]]]) {
        const candidates = shuffle(pool.filter(item => item.band === band && item.section === section), `${seed}:${band}:${section}`);
        const diverse = [...candidates].sort((a, b) => {
          const aKey = a.audioGroup || a.alternateFormGroup || a.id;
          const bKey = b.audioGroup || b.alternateFormGroup || b.id;
          return hashString(`${seed}:${aKey}`) - hashString(`${seed}:${bKey}`);
        });
        for (const item of diverse) {
          if (selected.filter(candidate => candidate.band === band && candidate.section === section).length >= count) break;
          if (selectedIds.has(item.id) || (item.scenarioKey && scenarios.has(item.scenarioKey))) continue;
          selected.push(item);
          selectedIds.add(item.id);
          if (item.scenarioKey) scenarios.add(item.scenarioKey);
        }
        const actual = selected.filter(item => item.band === band && item.section === section).length;
        if (actual !== count) throw new Error(`CONTENT DATA ERROR: unable to select ${count} ${band} ${section} items (found ${actual})`);
      }
    }
    return orderForExperience(selected, seed);
  }

  function orderForExperience(items, seed) {
    const ordered = [];
    for (const band of LEVELS) {
      const bandItems = items.filter(item => item.band === band);
      const reading = shuffle(bandItems.filter(item => item.section === "Reading"), `${seed}:${band}:reading-order`);
      const listening = bandItems.filter(item => item.section === "Listening");
      const groups = new Map();
      for (const item of listening) {
        const key = item.audioGroup || item.id;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(item);
      }
      const audioGroups = shuffle([...groups.entries()], `${seed}:${band}:audio-groups`).map(([, group]) => shuffle(group, `${seed}:${band}:${group[0].audioGroup || group[0].id}`));
      while (reading.length || audioGroups.length) {
        if (reading.length) ordered.push(reading.shift());
        if (audioGroups.length) ordered.push(...audioGroups.shift());
      }
    }
    return ordered;
  }

  function selectQuickPath(route, seed, seenScenarioKeys = new Set()) {
    const plan = QUICK_PLAN[route];
    if (!plan) throw new Error(`Unknown Quick route ${route}`);
    return selectFromPlan(QUICK_ITEMS_RUNTIME, plan, `${seed}:quick`, new Set(), seenScenarioKeys);
  }

  function selectFullPath(quickResult, seed, usedIds, seenScenarioKeys = new Set()) {
    const route = quickResult.advancedRangeDetected ? "ADVANCED" : quickResult.anchorRank;
    const plan = FULL_PLAN[route] || FULL_PLAN.A1;
    return selectFromPlan([...QUICK_ITEMS_RUNTIME, ...FULL_ONLY_ITEMS], plan, `${seed}:full`, new Set(usedIds), seenScenarioKeys);
  }

  function evidenceStats(records) {
    const eligible = Object.values(records).filter(record => record && record.evidenceEligible !== false);
    const cells = {};
    for (const band of LEVELS) {
      cells[band] = { Reading: [], Listening: [] };
    }
    for (const record of eligible) cells[record.band][record.section].push(record);
    return { eligible, cells };
  }

  function cellSummary(stats, band, section) {
    const records = stats.cells[band][section];
    const score = records.length ? records.reduce((sum, record) => sum + record.score, 0) / records.length : null;
    return { records, count: records.length, score };
  }

  function isSecure(stats, band, section, minimum, threshold = SECURE) {
    const cell = cellSummary(stats, band, section);
    return cell.count >= minimum && cell.score >= threshold;
  }

  function estimateQuickSkill(stats, section) {
    let rank = "A1";
    for (const band of ["A1", "A2", "B1", "B2"]) {
      const cell = cellSummary(stats, band, section);
      if (cell.count >= 2 && cell.score >= SECURE) rank = band;
    }
    return rank;
  }

  function computeQuickResult(records, route) {
    const stats = evidenceStats(records);
    const readingRank = estimateQuickSkill(stats, "Reading");
    const listeningRank = estimateQuickSkill(stats, "Listening");
    const b2Secure = isSecure(stats, "B2", "Reading", 2) && isSecure(stats, "B2", "Listening", 2);
    const advancedReading = ["C1", "C2"].flatMap(band => stats.cells[band].Reading);
    const advancedListening = ["C1", "C2"].flatMap(band => stats.cells[band].Listening);
    const average = values => values.length ? values.reduce((sum, record) => sum + record.score, 0) / values.length : 0;
    const advancedRangeDetected = b2Secure && advancedReading.length >= 2 && advancedListening.length >= 2 && average(advancedReading) >= 0.75 && average(advancedListening) >= 0.75;
    const indices = [LEVELS.indexOf(readingRank), LEVELS.indexOf(listeningRank)];
    const lower = LEVELS[Math.min(...indices)];
    const upper = LEVELS[Math.max(...indices)];
    const anchorRank = advancedRangeDetected ? "B2" : lower;
    return Object.freeze({
      stage: "quick",
      route,
      advancedRangeDetected,
      anchorRank,
      overallRank: advancedRangeDetected ? null : (lower === upper ? lower : null),
      overallRange: advancedRangeDetected ? ["B2", "C2"] : (lower === upper ? null : [lower, upper]),
      readingRank,
      listeningRank,
      stats,
      confidence: lower === upper ? "CLEAR EVIDENCE" : "MIXED EVIDENCE"
    });
  }

  function distinctCount(records, field) {
    return new Set(records.map(record => record[field]).filter(Boolean)).size;
  }

  function c1Safeguard(stats) {
    const b2Secure = isSecure(stats, "B2", "Reading", 4) && isSecure(stats, "B2", "Listening", 4);
    const c1Reading = cellSummary(stats, "C1", "Reading");
    const c1Listening = cellSummary(stats, "C1", "Listening");
    const combined = [...c1Reading.records, ...c1Listening.records];
    return b2Secure && c1Reading.count >= 4 && c1Reading.score >= SECURE && c1Listening.count >= 4 && c1Listening.score >= SECURE && distinctCount(combined, "advancedConstruct") >= 3 && distinctCount(c1Reading.records, "stimulusKey") >= 2 && distinctCount(c1Listening.records, "stimulusKey") >= 2;
  }

  function c2Safeguard(stats) {
    if (!c1Safeguard(stats)) return false;
    const reading = cellSummary(stats, "C2", "Reading");
    const listening = cellSummary(stats, "C2", "Listening");
    const combined = [...reading.records, ...listening.records];
    return reading.count >= 5 && reading.score >= C2_SECURE && listening.count >= 5 && listening.score >= C2_SECURE && distinctCount(combined, "advancedConstruct") >= 3 && distinctCount(reading.records, "stimulusKey") >= 2 && distinctCount(listening.records, "stimulusKey") >= 2;
  }

  function estimateFullSkill(stats, section) {
    let rank = "A1";
    for (const band of ["A1", "A2", "B1", "B2"]) if (isSecure(stats, band, section, 4)) rank = band;
    if (isSecure(stats, "C1", section, 4)) rank = "C1";
    if (isSecure(stats, "C2", section, 5, C2_SECURE)) rank = "C2";
    return rank;
  }

  function computeFullResult(records) {
    const stats = evidenceStats(records);
    const readingRank = estimateFullSkill(stats, "Reading");
    const listeningRank = estimateFullSkill(stats, "Listening");
    let protectedRank = null;
    if (c2Safeguard(stats)) protectedRank = "C2";
    else if (c1Safeguard(stats)) protectedRank = "C1";
    else {
      for (const band of ["A1", "A2", "B1", "B2"]) {
        if (isSecure(stats, band, "Reading", 4) && isSecure(stats, band, "Listening", 4)) protectedRank = band;
      }
    }
    const skillIndices = [LEVELS.indexOf(readingRank), LEVELS.indexOf(listeningRank)];
    const lower = LEVELS[Math.min(...skillIndices)];
    const upper = LEVELS[Math.max(...skillIndices)];
    const overallRank = protectedRank && readingRank === listeningRank && LEVELS.indexOf(protectedRank) <= LEVELS.indexOf(readingRank) ? protectedRank : (lower === upper && LEVELS.indexOf(lower) <= 3 ? lower : null);
    return Object.freeze({
      stage: "full",
      overallRank,
      overallRange: overallRank ? null : [protectedRank || lower, upper],
      readingRank,
      listeningRank,
      c1SafeguardMet: c1Safeguard(stats),
      c2SafeguardMet: c2Safeguard(stats),
      stats,
      confidence: overallRank ? "CLEAR EVIDENCE" : "MIXED EVIDENCE"
    });
  }

  return Object.freeze({
    LEVELS, SECURE, C2_SECURE, hashString, shuffle, buildOptionOrders, presentedOptions,
    validateItem, validateRuntime, scoreOption, recordFirstResponse, gatewayRoute,
    selectQuickPath, selectFullPath, evidenceStats, cellSummary, isSecure,
    computeQuickResult, computeFullResult, c1Safeguard, c2Safeguard
  });
})();

if (typeof module !== "undefined" && module.exports) module.exports = ANGOLON_ENGINE;
