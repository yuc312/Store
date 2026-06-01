const currency = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  maximumFractionDigits: 0,
});

const currencyOne = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const numberFormat = new Intl.NumberFormat("zh-CN", {
  maximumFractionDigits: 0,
});

const percent = new Intl.NumberFormat("zh-CN", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const form = document.querySelector("#assumptionForm");
const LOGIN_PASSWORD = "12345";
const PRIVATE_LOGIN_PASSWORD = "6313";
const AUTH_STORAGE_KEY = "store-intelligence-authenticated";
const AUTH_ACCOUNT_KEY = "store-intelligence-account";
const STORAGE_KEY = "teasure-store-model-assumptions";
const STORE_STORAGE_KEY = "teasure-store-model-stores";
const SELECTED_STORE_KEY = "teasure-store-model-selected-store";
const LOCATION_STORAGE_KEY = "teasure-store-model-locations";
const ACCOUNT_SCOPED_KEYS = new Set([STORAGE_KEY, STORE_STORAGE_KEY, SELECTED_STORE_KEY, LOCATION_STORAGE_KEY]);
const DEFAULT_ASSUMPTIONS = {
  storeType: "标准店",
  investment: 865000,
  ticket: 32,
  dailyOrders: 365,
  operatingDays: 30.4,
  deliveryShare: 60,
  taxRate: 6,
  cogsRate: 24,
  wagesRate: 20.4,
  opexRate: 2.7,
  deliveryFeeRate: 26,
  occupancy: 57198,
  occupancyRatio: 16.3,
  occupancyMode: "amount",
  utilities: 5000,
  marketing: 500,
  headOfficeRate: 1,
  depreciationMonths: 59,
  operationMonths: 60,
};
let occupancyMode = "amount";
let heatmapMetric = "storeProfit";
let selectedStoreId = "";
let pendingSaveMode = null;
let selectedCompareStoreIds = [];
let activeCompareStoreIds = [];
let pendingDeleteStoreId = "";
let comparePnlMode = "amount";
let compareCycleMode = "day";
let memoryStores = [];
let activeAccount = "public";
let undoStack = [];
let isRestoringUndo = false;
const DEFAULT_WEEK_COEFFICIENTS = [1, 0.82, 0.87, 0.94, 1.04, 1.25, 1.08];
const DEFAULT_MONTH_COEFFICIENTS = [0.79, 0.85, 0.92, 0.98, 1.04, 1.08, 1.15, 1.11, 1.01, 0.96, 0.88, 1.23];
let daySalesValues = [];
let weekCoefficients = [...DEFAULT_WEEK_COEFFICIENTS];
let monthCoefficients = [...DEFAULT_MONTH_COEFFICIENTS];
let activeCycleDrag = null;
const DEFAULT_ABILITY = [
  { label: "产品力", score: 3.6 },
  { label: "服务力", score: 3.4 },
  { label: "运营力", score: 3.2 },
  { label: "选址力", score: 3 },
  { label: "品牌力", score: 3.5 },
];
const DEFAULT_LOCATION_TAGS = ["客流密度", "目标客群", "交通可达", "竞品压力", "租金效率", "品牌适配"];
const LOCATION_CITIES = ["北京", "上海", "杭州", "西安", "郑州"];
const CITY_ANCHORS = {
  北京: { x: 52, y: 35 },
  上海: { x: 64, y: 55 },
  杭州: { x: 58, y: 64 },
  西安: { x: 35, y: 52 },
  郑州: { x: 43, y: 45 },
};
const BEIJING_MAP_POINTS = [
  { label: "海淀", x: 34, y: 34 },
  { label: "朝阳", x: 64, y: 38 },
  { label: "东城", x: 50, y: 43 },
  { label: "西城", x: 43, y: 45 },
  { label: "丰台", x: 42, y: 62 },
  { label: "通州", x: 74, y: 55 },
  { label: "大兴", x: 55, y: 75 },
];
const BEIJING_DETAIL_POINTS = [
  { label: "中关村", x: 36, y: 33 },
  { label: "五道口", x: 39, y: 29 },
  { label: "西单", x: 45, y: 43 },
  { label: "三里屯", x: 60, y: 39 },
  { label: "国贸", x: 63, y: 47 },
  { label: "望京", x: 63, y: 30 },
  { label: "亦庄", x: 63, y: 70 },
  { label: "通州北苑", x: 76, y: 53 },
];
const BEIJING_MAP_WIDTH_KM = 52;
let locationState = {
  tags: [...DEFAULT_LOCATION_TAGS],
  locations: [],
  coverageRadius: 2,
  coverageVisible: false,
};
let locationInputRows = [];
let pendingAddressRowId = "";
let locationMapZoom = 1;
let activeLocationDrag = null;
let locationInterferenceRows = [];
const COMPARE_COLORS = ["#4d2a11", "#943f31", "#5f6f55", "#c9ae7c", "#7a4a1f", "#c8845c"];
const COMPARE_CYCLE_COLORS = [
  "#4d2a11",
  "#943f31",
  "#5f6f55",
  "#b68254",
  "#2f2118",
  "#8b6f43",
  "#6e3c20",
  "#a95f4c",
  "#3f4a37",
  "#c9ae7c",
  "#704f2d",
  "#b86d58",
];

const loginControls = {
  screen: document.querySelector("#loginScreen"),
  form: document.querySelector("#loginForm"),
  password: document.querySelector("#loginPassword"),
  error: document.querySelector("#loginError"),
};

const inputs = {
  storeType: document.querySelector("#storeType"),
  investment: document.querySelector("#investment"),
  ticket: document.querySelector("#ticket"),
  dailyOrders: document.querySelector("#dailyOrders"),
  operatingDays: document.querySelector("#operatingDays"),
  deliveryShare: document.querySelector("#deliveryShare"),
  taxRate: document.querySelector("#taxRate"),
  cogsRate: document.querySelector("#cogsRate"),
  wagesRate: document.querySelector("#wagesRate"),
  opexRate: document.querySelector("#opexRate"),
  deliveryFeeRate: document.querySelector("#deliveryFeeRate"),
  occupancy: document.querySelector("#occupancy"),
  occupancyRatio: document.querySelector("#occupancyRatio"),
  utilities: document.querySelector("#utilities"),
  marketing: document.querySelector("#marketing"),
  headOfficeRate: document.querySelector("#headOfficeRate"),
  depreciationMonths: document.querySelector("#depreciationMonths"),
  operationMonths: document.querySelector("#operationMonths"),
};

const rangeLabels = {
  deliveryShare: document.querySelector("#deliveryShareValue"),
  taxRate: document.querySelector("#taxRateValue"),
  cogsRate: document.querySelector("#cogsRateValue"),
  wagesRate: document.querySelector("#wagesRateValue"),
  opexRate: document.querySelector("#opexRateValue"),
  deliveryFeeRate: document.querySelector("#deliveryFeeRateValue"),
  occupancyRatio: document.querySelector("#occupancyRatioValue"),
  headOfficeRate: document.querySelector("#headOfficeRateValue"),
};

const outputs = {
  grossSalesKpi: document.querySelector("#grossSalesKpi"),
  salesFormula: document.querySelector("#salesFormula"),
  storeProfitKpi: document.querySelector("#storeProfitKpi"),
  storeMarginKpi: document.querySelector("#storeMarginKpi"),
  ebitdaKpi: document.querySelector("#ebitdaKpi"),
  ebitdaMarginKpi: document.querySelector("#ebitdaMarginKpi"),
  paybackKpi: document.querySelector("#paybackKpi"),
  paybackNote: document.querySelector("#paybackNote"),
  investmentValue: document.querySelector("#investmentValue"),
  wagesCostValue: document.querySelector("#wagesCostValue"),
  occupancyCostValue: document.querySelector("#occupancyCostValue"),
  utilitiesRateValue: document.querySelector("#utilitiesRateValue"),
  utilitiesCostValue: document.querySelector("#utilitiesCostValue"),
  marketingRateValue: document.querySelector("#marketingRateValue"),
  marketingCostValue: document.querySelector("#marketingCostValue"),
  profitHealthBadge: document.querySelector("#profitHealthBadge"),
  waterfallChart: document.querySelector("#waterfallChart"),
  pnlRows: document.querySelector("#pnlRows"),
  sensitivityList: document.querySelector("#sensitivityList"),
  heatmapChart: document.querySelector("#heatmapChart"),
  heatmapTooltip: document.querySelector("#heatmapTooltip"),
  dayShareTotal: document.querySelector("#dayShareTotal"),
  cycleSlotCount: document.querySelector("#cycleSlotCount"),
  dayCycleSummary: document.querySelector("#dayCycleSummary"),
  weekCycleSummary: document.querySelector("#weekCycleSummary"),
  monthCycleSummary: document.querySelector("#monthCycleSummary"),
  dayCycleChart: document.querySelector("#dayCycleChart"),
  weekCycleChart: document.querySelector("#weekCycleChart"),
  monthCycleChart: document.querySelector("#monthCycleChart"),
  monthSummary: document.querySelector("#monthSummary"),
  cycleGrossSales: document.querySelector("#cycleGrossSales"),
  cycleDailySales: document.querySelector("#cycleDailySales"),
  cycleEbitda: document.querySelector("#cycleEbitda"),
  cycleStoreProfit: document.querySelector("#cycleStoreProfit"),
  cyclePayback: document.querySelector("#cyclePayback"),
  storeSaveEyebrow: document.querySelector("#storeSaveEyebrow"),
  storeSaveTitle: document.querySelector("#storeSaveTitle"),
  storeSaveMessage: document.querySelector("#storeSaveMessage"),
  compareStoreList: document.querySelector("#compareStoreList"),
  compareSelectionNote: document.querySelector("#compareSelectionNote"),
  comparePnlChart: document.querySelector("#comparePnlChart"),
  compareCycleChart: document.querySelector("#compareCycleChart"),
  abilityModel: document.querySelector("#abilityModel"),
  locationInputRows: document.querySelector("#locationInputRows"),
  locationMap: document.querySelector("#locationMap"),
  locationCards: document.querySelector("#locationCards"),
  locationRadar: document.querySelector("#locationRadar"),
  locationTagList: document.querySelector("#locationTagList"),
  locationInterferenceBody: document.querySelector("#locationInterferenceBody"),
};

const controls = {
  dashboardNavButtons: [...document.querySelectorAll("[data-dashboard-target]")],
  dashboardSections: [...document.querySelectorAll("[data-dashboard-section]")],
  logoutButton: document.querySelector("#logoutButton"),
  undoButton: document.querySelector("#undoButton"),
  storeSelect: document.querySelector("#storeSelect"),
  cycleStoreSelect: document.querySelector("#cycleStoreSelect"),
  assumptionSave: document.querySelector("#assumptionSave"),
  cycleSave: document.querySelector("#cycleSave"),
  formulaToggle: document.querySelector("#formulaToggle"),
  formulaPanel: document.querySelector("#formulaPanel"),
  rentModeToggle: document.querySelector("#rentModeToggle"),
  occupancyAmountControl: document.querySelector("#occupancyAmountControl"),
  occupancyRatioControl: document.querySelector("#occupancyRatioControl"),
  leverModalOpen: document.querySelector("#leverModalOpen"),
  leverModalClose: document.querySelector("#leverModalClose"),
  leverModal: document.querySelector("#leverModal"),
  heatmapMetricButtons: [...document.querySelectorAll("[data-heatmap-metric]")],
  cycleSettingsOpen: document.querySelector("#cycleSettingsOpen"),
  cycleSettingsClose: document.querySelector("#cycleSettingsClose"),
  cycleSettingsDone: document.querySelector("#cycleSettingsDone"),
  cycleSettingsModal: document.querySelector("#cycleSettingsModal"),
  storeSaveModal: document.querySelector("#storeSaveModal"),
  storeSaveClose: document.querySelector("#storeSaveClose"),
  storeSaveCancel: document.querySelector("#storeSaveCancel"),
  storeSaveConfirm: document.querySelector("#storeSaveConfirm"),
  storeSaveName: document.querySelector("#storeSaveName"),
  storeDeleteModal: document.querySelector("#storeDeleteModal"),
  storeDeleteClose: document.querySelector("#storeDeleteClose"),
  storeDeleteCancel: document.querySelector("#storeDeleteCancel"),
  storeDeleteConfirm: document.querySelector("#storeDeleteConfirm"),
  storeDeleteMessage: document.querySelector("#storeDeleteMessage"),
  dayAutoAlign: document.querySelector("#dayAutoAlign"),
  weekAutoAlign: document.querySelector("#weekAutoAlign"),
  monthAutoAlign: document.querySelector("#monthAutoAlign"),
  compareRun: document.querySelector("#compareRun"),
  comparePnlModeToggle: document.querySelector("#comparePnlModeToggle"),
  compareCycleButtons: [...document.querySelectorAll("[data-cycle-compare-mode]")],
  cycleOpenTime: document.querySelector("#cycleOpenTime"),
  cycleCloseTime: document.querySelector("#cycleCloseTime"),
  cycleSlotHours: document.querySelector("#cycleSlotHours"),
  locationRowAdd: document.querySelector("#locationRowAdd"),
  locationAnalyze: document.querySelector("#locationAnalyze"),
  locationMapZoomOut: document.querySelector("#locationMapZoomOut"),
  locationMapZoomIn: document.querySelector("#locationMapZoomIn"),
  locationCoverageOpen: document.querySelector("#locationCoverageOpen"),
  locationTagInput: document.querySelector("#locationTagInput"),
  locationTagAdd: document.querySelector("#locationTagAdd"),
  locationAddressModal: document.querySelector("#locationAddressModal"),
  locationAddressClose: document.querySelector("#locationAddressClose"),
  locationAddressCancel: document.querySelector("#locationAddressCancel"),
  locationAddressConfirm: document.querySelector("#locationAddressConfirm"),
  locationAddressSearch: document.querySelector("#locationAddressSearch"),
  locationAddressPreview: document.querySelector("#locationAddressPreview"),
  locationCoverageModal: document.querySelector("#locationCoverageModal"),
  locationCoverageClose: document.querySelector("#locationCoverageClose"),
  locationCoverageCancel: document.querySelector("#locationCoverageCancel"),
  locationCoverageConfirm: document.querySelector("#locationCoverageConfirm"),
  locationCoverageRadius: document.querySelector("#locationCoverageRadius"),
  locationInterferenceOpen: document.querySelector("#locationInterferenceOpen"),
  locationInterferenceModal: document.querySelector("#locationInterferenceModal"),
  locationInterferenceClose: document.querySelector("#locationInterferenceClose"),
  locationInterferenceCancel: document.querySelector("#locationInterferenceCancel"),
};

const PNL_ITEMS = [
  { key: "grossSales", label: "月营业额", value: (model) => model.grossSales },
  { key: "tax", label: "税", value: (model) => model.tax },
  { key: "netRevenue", label: "净收入", value: (model) => model.netRevenue },
  { key: "cogs", label: "物料成本", value: (model) => model.cogs },
  { key: "occupancy", label: "租赁成本", value: (model) => model.occupancy },
  { key: "wages", label: "人力成本", value: (model) => model.wages },
  { key: "utilities", label: "水电费", value: (model) => model.utilities },
  { key: "opex", label: "其他运营费用", value: (model) => model.opex },
  { key: "deliveryFee", label: "外卖服务费", value: (model) => model.deliveryFee },
  { key: "marketing", label: "市场费用", value: (model) => model.marketing },
  { key: "headOffice", label: "总部管理费", value: (model) => model.headOffice },
  { key: "depreciation", label: "摊销折旧", value: (model) => model.depreciation },
  { key: "storeProfit", label: "门店利润", value: (model) => model.storeProfit },
  { key: "ebitda", label: "EBITA", value: (model) => model.ebitda },
];

function toNumber(input) {
  return Number(input.value) || 0;
}

function rate(value) {
  return value / 100;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function scopedStorageKey(key) {
  if (activeAccount === "private" && ACCOUNT_SCOPED_KEYS.has(key)) return `${key}:private`;
  return key;
}

function storageGet(key) {
  try {
    return localStorage.getItem(scopedStorageKey(key));
  } catch (error) {
    console.warn("Storage read failed.", error);
    return undefined;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(scopedStorageKey(key), value);
    return true;
  } catch (error) {
    console.warn("Storage write failed.", error);
    return false;
  }
}

function storageRemove(key) {
  try {
    localStorage.removeItem(scopedStorageKey(key));
  } catch (error) {
    console.warn("Storage remove failed.", error);
  }
}

function unlockDashboard() {
  document.body.classList.remove("locked");
  if (loginControls.screen) loginControls.screen.hidden = true;
}

function lockDashboard() {
  try {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    sessionStorage.removeItem(AUTH_ACCOUNT_KEY);
  } catch (error) {
    console.warn("Session storage clear failed.", error);
  }
  document.body.classList.add("locked");
  if (loginControls.screen) loginControls.screen.hidden = false;
  if (loginControls.password) {
    loginControls.password.value = "";
    if (loginControls.error) loginControls.error.hidden = true;
    requestAnimationFrame(() => loginControls.password.focus());
  }
}

function normalizeLoginPassword(value) {
  return String(value || "")
    .trim()
    .replace(/[０-９]/g, (digit) => String.fromCharCode(digit.charCodeAt(0) - 0xfee0));
}

function initLogin() {
  if (!loginControls.screen || !loginControls.form || !loginControls.password) {
    document.body.classList.remove("locked");
    return;
  }
  try {
    if (sessionStorage.getItem(AUTH_STORAGE_KEY) === "true") {
      activeAccount = sessionStorage.getItem(AUTH_ACCOUNT_KEY) === "private" ? "private" : "public";
      unlockDashboard();
      return;
    }
  } catch (error) {
    console.warn("Session storage read failed.", error);
  }
  loginControls.screen.hidden = false;
  document.body.classList.add("locked");
  requestAnimationFrame(() => loginControls.password.focus());
}

function readAssumptions() {
  return {
    storeType: inputs.storeType.value || DEFAULT_ASSUMPTIONS.storeType,
    investment: toNumber(inputs.investment),
    ticket: toNumber(inputs.ticket),
    dailyOrders: toNumber(inputs.dailyOrders),
    operatingDays: toNumber(inputs.operatingDays),
    deliveryShare: toNumber(inputs.deliveryShare),
    taxRate: toNumber(inputs.taxRate),
    cogsRate: toNumber(inputs.cogsRate),
    wagesRate: toNumber(inputs.wagesRate),
    opexRate: toNumber(inputs.opexRate),
    deliveryFeeRate: toNumber(inputs.deliveryFeeRate),
    occupancy: toNumber(inputs.occupancy),
    occupancyRatio: toNumber(inputs.occupancyRatio),
    occupancyMode,
    utilities: toNumber(inputs.utilities),
    marketing: toNumber(inputs.marketing),
    headOfficeRate: toNumber(inputs.headOfficeRate),
    depreciationMonths: toNumber(inputs.depreciationMonths),
    operationMonths: toNumber(inputs.operationMonths),
  };
}

function normalizeAssumptions(assumptions = {}) {
  const normalized = { ...DEFAULT_ASSUMPTIONS, ...(assumptions || {}) };
  Object.keys(DEFAULT_ASSUMPTIONS).forEach((key) => {
    if (key === "occupancyMode" || key === "storeType") return;
    normalized[key] = Number(normalized[key]);
    if (!Number.isFinite(normalized[key])) normalized[key] = DEFAULT_ASSUMPTIONS[key];
  });
  normalized.occupancyMode = normalized.occupancyMode === "ratio" ? "ratio" : "amount";
  if (Math.abs(normalized.operatingDays - 30.04) < 0.000001) {
    normalized.operatingDays = DEFAULT_ASSUMPTIONS.operatingDays;
  }
  normalized.storeType = ["小型店", "标准店", "大型店"].includes(normalized.storeType)
    ? normalized.storeType
    : DEFAULT_ASSUMPTIONS.storeType;
  return normalized;
}

function normalizeAbility(rawAbility = []) {
  const source = Array.isArray(rawAbility) ? rawAbility : [];
  const normalized = source
    .map((item, index) => {
      if (!item || typeof item !== "object") return null;
      const label = String(item.label || "").trim() || `标签 ${index + 1}`;
      const score = clamp(Number(item.score) || 0, 0, 5);
      return { label, score };
    })
    .filter(Boolean);
  DEFAULT_ABILITY.forEach((item) => {
    if (normalized.length >= 3 && source.length) return;
    if (!normalized.some((entry) => entry.label === item.label)) {
      normalized.push({ ...item });
    }
  });
  while (normalized.length < 3) {
    normalized.push({ label: `标签 ${normalized.length + 1}`, score: 3 });
  }
  return normalized;
}

function normalizeStore(rawStore, index = 0) {
  if (!rawStore || typeof rawStore !== "object") return null;
  const rawAssumptions = rawStore.assumptions || rawStore;
  return {
    id: rawStore.id || createStoreId(),
    name: rawStore.name || `门店 ${index + 1}`,
    assumptions: normalizeAssumptions(rawAssumptions),
    cycle: rawStore.cycle || null,
    ability: normalizeAbility(rawStore.ability),
    locationAddress: rawStore.locationAddress || "",
    savedAt: rawStore.savedAt || new Date().toISOString(),
  };
}

function getStores() {
  try {
    const rawStores = storageGet(STORE_STORAGE_KEY);
    if (rawStores === undefined) return memoryStores;
    if (rawStores === null) return memoryStores.length ? memoryStores : [];
    const stores = JSON.parse(rawStores || "[]");
    if (!Array.isArray(stores)) return memoryStores;
    const normalizedStores = stores.map(normalizeStore).filter(Boolean);
    memoryStores = normalizedStores;
    return normalizedStores;
  } catch (error) {
    console.warn("Saved stores could not be loaded.", error);
    return memoryStores;
  }
}

function setStores(stores) {
  const normalizedStores = stores.map(normalizeStore).filter(Boolean);
  memoryStores = normalizedStores;
  storageSet(STORE_STORAGE_KEY, JSON.stringify(normalizedStores));
}

function createStoreId() {
  return `store-${Date.now()}-${Math.round(Math.random() * 10000)}`;
}

function getStoreById(storeId) {
  return getStores().find((store) => store.id === storeId) || null;
}

function getNextStoreName(stores) {
  let index = stores.length + 1;
  const names = new Set(stores.map((store) => store.name));
  while (names.has(`门店 ${index}`)) {
    index += 1;
  }
  return `门店 ${index}`;
}

function updateStoreSelectors() {
  const stores = getStores();
  const selectedExists = stores.some((store) => store.id === selectedStoreId);
  if (!selectedExists) selectedStoreId = "";

  const storeOptions = stores
    .map((store) => `<option value="${escapeHtml(store.id)}">${escapeHtml(store.name)}</option>`)
    .join("");
  controls.storeSelect.innerHTML = `<option value="">新门店</option>${storeOptions}`;
  controls.cycleStoreSelect.innerHTML = `<option value="">新门店</option>${storeOptions}`;
  controls.storeSelect.value = selectedStoreId;
  controls.cycleStoreSelect.value = selectedStoreId || "";
  selectedCompareStoreIds = selectedCompareStoreIds.filter((storeId) => stores.some((store) => store.id === storeId));
  activeCompareStoreIds = activeCompareStoreIds.filter((storeId) => stores.some((store) => store.id === storeId));
  renderCompareStoreList();
}

function selectStore(storeId) {
  selectedStoreId = storeId;
  const store = getStoreById(storeId);
  if (store) {
    applyAssumptions(store.assumptions);
    applyCycleState(store.cycle);
    storageSet(SELECTED_STORE_KEY, storeId);
  } else {
    resetCycleCurves();
    storageRemove(SELECTED_STORE_KEY);
  }
  updateStoreSelectors();
  render();
}

function applyAssumptions(assumptions) {
  Object.entries(inputs).forEach(([key, input]) => {
    if (assumptions[key] !== undefined && assumptions[key] !== null) {
      input.value = assumptions[key];
    }
  });
  if (assumptions.operationMonths === undefined || assumptions.operationMonths === null) {
    inputs.operationMonths.value = 60;
  }
  occupancyMode = assumptions.occupancyMode === "ratio" ? "ratio" : "amount";
}

function loadSavedAssumptions() {
  try {
    loadLocationState();
    let stores = getStores();
    if (!stores.length) {
      const legacy = storageGet(STORAGE_KEY);
      if (legacy) {
        const assumptions = JSON.parse(legacy);
        stores = [
          {
            id: createStoreId(),
            name: "门店 1",
            assumptions,
            savedAt: assumptions.savedAt || new Date().toISOString(),
          },
        ];
        setStores(stores);
      }
    }

    selectedStoreId = storageGet(SELECTED_STORE_KEY) || "";
    if (!stores.some((store) => store.id === selectedStoreId)) {
      selectedStoreId = stores[0]?.id || "";
    }
    const selectedStore = getStoreById(selectedStoreId);
    if (selectedStore) {
      applyAssumptions(selectedStore.assumptions);
      applyCycleState(selectedStore.cycle);
    } else {
      applyAssumptions(DEFAULT_ASSUMPTIONS);
      resetCycleCurves();
    }
    updateStoreSelectors();
  } catch (error) {
    console.warn("Saved assumptions could not be loaded.", error);
    loadLocationState();
    updateStoreSelectors();
  }
}

function flashButton(button, text, className = "saved", duration = 1400) {
  const originalContent = button.innerHTML;
  button.textContent = text;
  button.classList.add(className);
  window.setTimeout(() => {
    button.innerHTML = originalContent;
    button.classList.remove(className);
  }, duration);
}

function getSaveDefaultName() {
  try {
    const stores = getStores();
    const selectedStore = getStoreById(selectedStoreId);
    return selectedStore?.name || getNextStoreName(stores);
  } catch (error) {
    return "门店 1";
  }
}

function openStoreSaveModal(mode) {
  pendingSaveMode = mode;
  const isCycle = mode === "cycle";
  outputs.storeSaveEyebrow.textContent = isCycle ? "SAVE CYCLE" : "SAVE STORE";
  outputs.storeSaveTitle.textContent = isCycle ? "保存周期模拟" : "保存门店数据";
  outputs.storeSaveMessage.textContent = isCycle
    ? "确认保存新门店的周期模拟数据？未保存过的门店会同步保存当前经营假设。"
    : "确认保存当前经营假设？保存前可以修改门店名称。";
  controls.storeSaveName.value = getSaveDefaultName();
  controls.storeSaveModal.hidden = false;
  controls.storeSaveName.focus();
  controls.storeSaveName.select();
}

function openDeleteStoreModal(storeId) {
  const store = getStoreById(storeId);
  if (!store) return;
  pendingDeleteStoreId = storeId;
  controls.storeDeleteMessage.textContent = `确认删除「${store.name}」？删除后经营模拟、周期模拟和多店对比中都不再显示。`;
  controls.storeDeleteModal.hidden = false;
}

function closeDeleteStoreModal() {
  pendingDeleteStoreId = "";
  controls.storeDeleteModal.hidden = true;
}

function deleteStore(storeId) {
  const stores = getStores().filter((store) => store.id !== storeId);
  setStores(stores);
  if (selectedStoreId === storeId) {
    selectedStoreId = "";
    storageRemove(SELECTED_STORE_KEY);
    applyAssumptions(DEFAULT_ASSUMPTIONS);
    resetCycleCurves();
  }
  selectedCompareStoreIds = selectedCompareStoreIds.filter((id) => id !== storeId);
  activeCompareStoreIds = activeCompareStoreIds.filter((id) => id !== storeId);
  updateStoreSelectors();
  render();
}

function confirmDeleteStore() {
  const storeId = pendingDeleteStoreId;
  closeDeleteStoreModal();
  if (storeId) deleteStore(storeId);
}

function closeStoreSaveModal() {
  pendingSaveMode = null;
  controls.storeSaveModal.hidden = true;
}

function upsertStore(name, updates) {
  const stores = getStores();
  const trimmedName = (name || "").trim() || getNextStoreName(stores);
  let existingIndex = stores.findIndex((store) => store.id === selectedStoreId);
  if (existingIndex < 0) {
    existingIndex = stores.findIndex((store) => store.name === trimmedName);
  }
  const now = new Date().toISOString();
  if (existingIndex >= 0) {
    stores[existingIndex] = {
      ...stores[existingIndex],
      ...updates,
      name: trimmedName,
      savedAt: now,
    };
    selectedStoreId = stores[existingIndex].id;
  } else {
    const store = {
      id: createStoreId(),
      name: trimmedName,
      assumptions: readAssumptions(),
      savedAt: now,
      ...updates,
    };
    stores.push(store);
    selectedStoreId = store.id;
  }
  setStores(stores);
  storageSet(SELECTED_STORE_KEY, selectedStoreId);
  updateStoreSelectors();
}

function saveAssumptions(name) {
  try {
    const assumptions = readAssumptions();
    upsertStore(name, { assumptions });
    render();
    flashButton(controls.assumptionSave, "已保存");
  } catch (error) {
    console.warn("Assumption save failed.", error);
    flashButton(controls.assumptionSave, "保存失败", "danger", 1800);
  }
}

function saveCycleData(name) {
  try {
    const cycle = readCycleState();
    const assumptions = readAssumptions();
    upsertStore(name, { assumptions, cycle });
    render();
    flashButton(controls.cycleSave, "已保存");
  } catch (error) {
    console.warn("Cycle save failed.", error);
    flashButton(controls.cycleSave, "保存失败", "danger", 1800);
  }
}

function confirmStoreSave() {
  const name = controls.storeSaveName.value;
  const mode = pendingSaveMode;
  closeStoreSaveModal();
  if (mode === "cycle") {
    saveCycleData(name);
  } else {
    saveAssumptions(name);
  }
}

function calculate(assumptions) {
  const grossSales = assumptions.ticket * assumptions.dailyOrders * assumptions.operatingDays;
  const deliveryIncome = grossSales * rate(assumptions.deliveryShare);
  const tax = grossSales * rate(assumptions.taxRate);
  const netRevenue = grossSales - tax;
  const cogs = netRevenue * rate(assumptions.cogsRate);
  const occupancy =
    assumptions.occupancyMode === "ratio"
      ? grossSales * rate(assumptions.occupancyRatio)
      : assumptions.occupancy;
  const wages = netRevenue * rate(assumptions.wagesRate);
  const utilities = assumptions.utilities;
  const opex = netRevenue * rate(assumptions.opexRate);
  const deliveryFee = deliveryIncome * rate(assumptions.deliveryFeeRate);
  const marketing = assumptions.marketing;
  const headOffice = netRevenue * rate(assumptions.headOfficeRate);
  const depreciation = assumptions.investment / Math.max(assumptions.depreciationMonths, 1);
  const storeProfit =
    netRevenue -
    cogs -
    occupancy -
    wages -
    utilities -
    opex -
    deliveryFee -
    marketing -
    headOffice -
    depreciation;
  const ebitda = storeProfit + depreciation;
  const totalCost =
    tax +
    cogs +
    occupancy +
    wages +
    utilities +
    opex +
    deliveryFee +
    marketing +
    headOffice +
    depreciation;

  return {
    ...assumptions,
    grossSales,
    deliveryIncome,
    tax,
    netRevenue,
    cogs,
    occupancy,
    wages,
    utilities,
    opex,
    deliveryFee,
    marketing,
    headOffice,
    depreciation,
    storeProfit,
    ebitda,
    totalCost,
  };
}

function formatMoney(value, oneDecimal = false) {
  if (Math.abs(value) < 1000000 || !oneDecimal) {
    return currency.format(value);
  }
  return currencyOne.format(value / 10000).replace("CN¥", "¥") + "万";
}

function formatPlainMoney(value) {
  return numberFormat.format(Math.round(value));
}

function formatRate(value) {
  if (!Number.isFinite(value)) return "0.0%";
  return percent.format(value);
}

function formatSignedMoney(value) {
  if (Math.abs(value) < 0.5) return "¥0";
  return `${value > 0 ? "+" : "-"}¥${formatPlainMoney(Math.abs(value))}`;
}

function formatSignedRate(value) {
  if (!Number.isFinite(value) || Math.abs(value) < 0.00001) return "0.0%";
  return `${value > 0 ? "+" : ""}${formatRate(value)}`;
}

function moneyText(value) {
  return `¥${formatPlainMoney(value)}`;
}

function resetCycleCurves() {
  daySalesValues = [];
  weekCoefficients = [...DEFAULT_WEEK_COEFFICIENTS];
  monthCoefficients = [...DEFAULT_MONTH_COEFFICIENTS];
}

function applyCycleState(cycle) {
  if (!cycle) {
    resetCycleCurves();
    return;
  }
  controls.cycleOpenTime.value = cycle.openTime || "08:00";
  controls.cycleCloseTime.value = cycle.closeTime || "22:00";
  controls.cycleSlotHours.value = cycle.slotHours || 2;
  daySalesValues = Array.isArray(cycle.daySalesValues) ? cycle.daySalesValues.map(Number).filter(Number.isFinite) : [];
  weekCoefficients =
    Array.isArray(cycle.weekCoefficients) && cycle.weekCoefficients.length === 7
      ? cycle.weekCoefficients.map((value) => Math.max(Number(value) || 0, 0))
      : [...DEFAULT_WEEK_COEFFICIENTS];
  monthCoefficients =
    Array.isArray(cycle.monthCoefficients) && cycle.monthCoefficients.length === 12
      ? cycle.monthCoefficients.map((value) => Math.max(Number(value) || 0, 0))
      : [...DEFAULT_MONTH_COEFFICIENTS];
}

function readCycleState() {
  const model = getCycleModel();
  const dailySales = (model.grossSales * 12) / 365;
  const slots = getCycleSlots();
  syncDaySalesValues(slots.length, dailySales);
  return {
    openTime: controls.cycleOpenTime.value,
    closeTime: controls.cycleCloseTime.value,
    slotHours: Number(controls.cycleSlotHours.value) || 2,
    daySalesValues: [...daySalesValues],
    weekCoefficients: [...weekCoefficients],
    monthCoefficients: [...monthCoefficients],
    savedAt: new Date().toISOString(),
  };
}

function parseTimeToMinutes(value) {
  const [hours = "0", minutes = "0"] = String(value || "0:00").split(":");
  return Number(hours) * 60 + Number(minutes);
}

function minutesToTimeLabel(minutes) {
  const normalized = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}`;
}

function getCycleSlots() {
  const start = parseTimeToMinutes(controls.cycleOpenTime.value);
  const rawEnd = parseTimeToMinutes(controls.cycleCloseTime.value);
  const end = rawEnd <= start ? rawEnd + 1440 : rawEnd;
  const slotMinutes = clamp(Number(controls.cycleSlotHours.value) || 2, 0.5, 6) * 60;
  const slotCount = clamp(Math.ceil((end - start) / slotMinutes), 1, 48);

  return Array.from({ length: slotCount }, (_, index) => {
    const slotStart = start + index * slotMinutes;
    const slotEnd = Math.min(slotStart + slotMinutes, end);
    return `${minutesToTimeLabel(slotStart)}-${minutesToTimeLabel(slotEnd)}`;
  });
}

function buildDefaultDayShares(slotCount) {
  if (slotCount === 1) return [100];
  const center = (slotCount - 1) * 0.62;
  const raw = Array.from({ length: slotCount }, (_, index) => {
    const distance = Math.abs(index - center);
    const lunchLift = index > slotCount * 0.34 && index < slotCount * 0.54 ? 0.28 : 0;
    const eveningLift = index > slotCount * 0.58 ? 0.36 : 0;
    return Math.max(0.24, 1.15 - distance * 0.22 + lunchLift + eveningLift);
  });
  const total = raw.reduce((sum, value) => sum + value, 0);
  return raw.map((value) => (value / total) * 100);
}

function syncDaySalesValues(slotCount, dailySales) {
  if (daySalesValues.length === slotCount && daySalesValues.some((value) => value > 0)) return;
  const shares = buildDefaultDayShares(slotCount);
  daySalesValues = shares.map((share) => dailySales * (share / 100));
}

function setDaySalesValue(index, value) {
  daySalesValues[index] = Math.max(0, value);
}

function coefficientFromPointer(event, plot, min = 0, max = 5) {
  const rect = typeof plot.getBoundingClientRect === "function" ? plot.getBoundingClientRect() : plot;
  const ratio = 1 - clamp((event.clientY - rect.top) / Math.max(rect.height, 1), 0, 1);
  return min + ratio * (max - min);
}

function salesFromPointer(event, plot, maxValue) {
  const rect = typeof plot.getBoundingClientRect === "function" ? plot.getBoundingClientRect() : plot;
  const ratio = 1 - clamp((event.clientY - rect.top) / Math.max(rect.height, 1), 0, 1);
  return ratio * maxValue;
}

function formatDeltaRate(adjusted, baseline) {
  if (!baseline) return "0.0%";
  return formatSignedRate(adjusted / baseline - 1);
}

function renderCycleBenchmark(container, baselineLabel, baselineValue, adjustedLabel, adjustedValue) {
  container.innerHTML = `
    <span>${baselineLabel} <strong>${moneyText(baselineValue)}</strong></span>
    <span>${adjustedLabel} <strong>${moneyText(adjustedValue)}</strong></span>
    <span class="${adjustedValue >= baselineValue ? "positive-text" : "negative-text"}">${formatDeltaRate(adjustedValue, baselineValue)}</span>
  `;
}

function buildTrendPath(values, maxValue) {
  if (values.length < 2) return "";
  const points = values.map((value, index) => {
    const x = ((index + 0.5) / values.length) * 100;
    const y = 86 - clamp(value / Math.max(maxValue, 1), 0, 1) * 68;
    return { x, y };
  });
  return points
    .map((point, index) => {
      if (index === 0) return `M ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
      const previous = points[index - 1];
      const controlX = (previous.x + point.x) / 2;
      return `C ${controlX.toFixed(2)} ${previous.y.toFixed(2)}, ${controlX.toFixed(2)} ${point.y.toFixed(2)}, ${point.x.toFixed(2)} ${point.y.toFixed(2)}`;
    })
    .join(" ");
}

function renderCycleBars(container, items, options) {
  const maxValue = options.maxValue;
  const targetRatio = options.targetLine ? clamp(options.targetLine.value / Math.max(maxValue, 1), 0, 1) : 0;
  const targetTop = `${clamp(100 - targetRatio * 100, 5, 88)}%`;
  container.style.setProperty("--bar-count", items.length);
  container.style.setProperty("--cycle-gap", items.length > 18 ? "4px" : items.length > 12 ? "6px" : "10px");
  container.style.setProperty("--cycle-column-width", items.length > 18 ? "52%" : items.length > 12 ? "58%" : "64%");
  container.classList.toggle("dense", items.length > 12);
  const ranked = items
    .map((item, index) => ({ index, value: item.value }))
    .sort((a, b) => b.value - a.value);
  const lowIndexes = new Set(ranked.slice(Math.max(ranked.length - 2, 0)).map((item) => item.index));
  container.innerHTML = `
    <div class="cycle-plot" data-cycle-kind="${options.kind}" data-max-value="${maxValue}">
      <span class="cycle-grid-line top"></span>
      <span class="cycle-grid-line mid"></span>
      <span class="cycle-grid-line base"></span>
      ${
        options.targetLine
          ? `<span class="cycle-target-line" style="--target-top: ${targetTop}">${options.targetLine.label ? `<span>${options.targetLine.label}</span>` : ""}</span>`
          : ""
      }
      ${(options.quarters || [])
        .map(
          (quarter) => `
            <span class="quarter-marker" style="--quarter-left: ${quarter.left}%; --quarter-width: ${quarter.width}%">
              <span>${quarter.label}</span>
            </span>
          `,
        )
        .join("")}
      ${items
        .map((item, index) => {
          const height = clamp((item.value / maxValue) * 100, 2, 100);
          const isLocked = item.locked ? " locked" : "";
          const tone = lowIndexes.has(index) ? " low" : "";
          return `
            <button
              class="cycle-bar${isLocked}${tone}"
              type="button"
              style="--bar-height: ${height}%"
              data-cycle-kind="${options.kind}"
              data-index="${index}"
              aria-label="${item.label} ${item.display}"
            >
              <span class="cycle-value">${item.display}</span>
              <span class="cycle-detail">${item.detail || ""}</span>
              <span class="cycle-column"></span>
              <span class="cycle-label">${item.label}</span>
            </button>
          `;
        })
        .join("")}
    </div>
  `;
}

function getCycleModel() {
  return calculate(readAssumptions());
}

function renderCycleKpis(model) {
  const dailySales = (model.grossSales * 12) / 365;
  const payback = model.ebitda > 0 ? model.investment / model.ebitda : Infinity;
  outputs.cycleGrossSales.textContent = formatMoney(model.grossSales, true);
  outputs.cycleDailySales.textContent = moneyText(dailySales);
  outputs.cycleEbitda.textContent = formatMoney(model.ebitda, true);
  outputs.cycleStoreProfit.textContent = formatMoney(model.storeProfit, true);
  outputs.cyclePayback.textContent = Number.isFinite(payback) ? `${payback.toFixed(1)} 月` : "未回正";
}

function renderDayCycle() {
  const model = getCycleModel();
  const dailySales = (model.grossSales * 12) / 365;
  const slots = getCycleSlots();
  syncDaySalesValues(slots.length, dailySales);
  const adjustedDaySales = daySalesValues.reduce((sum, value) => sum + value, 0);
  outputs.dayShareTotal.textContent = adjustedDaySales ? "100.0%" : "0.0%";
  outputs.cycleSlotCount.textContent = String(slots.length);
  renderCycleBenchmark(outputs.dayCycleSummary, "日均", dailySales, "调整后", adjustedDaySales);
  renderCycleBars(
    outputs.dayCycleChart,
    slots.map((label, index) => ({
      label,
      value: daySalesValues[index],
      display: adjustedDaySales ? `${((daySalesValues[index] / adjustedDaySales) * 100).toFixed(1)}%` : "0.0%",
      detail: moneyText(daySalesValues[index]),
    })),
    {
      kind: "day",
      maxValue: Math.max(Math.max(...daySalesValues) * 1.28, 1),
      targetLine: {
        value: adjustedDaySales / Math.max(slots.length, 1),
        label: "日均",
      },
    },
  );
}

function getAdjustedDailySales() {
  const model = getCycleModel();
  const dailySales = (model.grossSales * 12) / 365;
  const slots = getCycleSlots();
  syncDaySalesValues(slots.length, dailySales);
  return daySalesValues.reduce((sum, value) => sum + value, 0);
}

function renderWeekCycle() {
  const adjustedDailySales = getAdjustedDailySales();
  const weeklySales = adjustedDailySales * 7;
  const weekLabels = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];
  const weekSales = weekCoefficients.map((coefficient) => Math.max(coefficient, 0) * adjustedDailySales);
  const adjustedWeekSales = weekSales.reduce((sum, value) => sum + value, 0);
  renderCycleBenchmark(outputs.weekCycleSummary, "周均", weeklySales, "调整后", adjustedWeekSales);
  renderCycleBars(
    outputs.weekCycleChart,
    weekLabels.map((label, index) => ({
      label,
      value: weekSales[index],
      display: `${index === 0 ? "1.00" : (weekCoefficients[index] / Math.max(weekCoefficients[0], 0.001)).toFixed(2)}x`,
      detail: moneyText(weekSales[index]),
    })),
    {
      kind: "week",
      maxValue: Math.max(adjustedDailySales, Math.max(...weekSales) * 1.32, 1),
      targetLine: {
        value: adjustedDailySales,
        label: "周均",
      },
    },
  );
}

function renderMonthCycle() {
  const model = getCycleModel();
  const baseMonthlySales = model.grossSales;
  const adjustedDailySales = getAdjustedDailySales();
  const annualSales = adjustedDailySales * 365;
  const monthlySales = annualSales / 12;
  const monthLabels = Array.from({ length: 12 }, (_, index) => `${index + 1}月`);
  const monthSales = monthCoefficients.map((coefficient) => Math.max(coefficient, 0) * baseMonthlySales);
  const adjustedAnnualSales = monthSales.reduce((sum, value) => sum + value, 0);
  const quarterSales = Array.from({ length: 4 }, (_, quarterIndex) =>
    monthSales
      .slice(quarterIndex * 3, quarterIndex * 3 + 3)
      .reduce((sum, value) => sum + value, 0),
  );
  renderCycleBenchmark(outputs.monthCycleSummary, "月均", monthlySales, "调整后", adjustedAnnualSales / 12);
  renderCycleBars(
    outputs.monthCycleChart,
    monthLabels.map((label, index) => ({
      label,
      value: monthSales[index],
      display: adjustedAnnualSales ? `${((monthSales[index] / adjustedAnnualSales) * 100).toFixed(1)}%` : "0.0%",
      detail: moneyText(monthSales[index]),
    })),
    {
      kind: "month",
      maxValue: Math.max(monthlySales, Math.max(...monthSales) * 1.32, 1),
      targetLine: {
        value: monthlySales,
        label: "月均",
      },
      quarters: quarterSales.map((value, index) => ({
        left: index * 25,
        width: 25,
        label: `Q${index + 1}`,
      })),
    },
  );
  outputs.monthSummary.innerHTML = `
    <div><span>调整后年销售</span><strong>${moneyText(adjustedAnnualSales)}</strong><small>${formatDeltaRate(adjustedAnnualSales, annualSales)}</small></div>
    ${quarterSales
      .map(
        (value, index) =>
          `<div><span>Q${index + 1}</span><strong>${moneyText(value)}</strong><small>${adjustedAnnualSales ? formatRate(value / adjustedAnnualSales) : "0.0%"}</small></div>`,
      )
      .join("")}
  `;
}

function autoAlignWeekCycle() {
  const adjustedDailySales = getAdjustedDailySales();
  const targetWeekSales = adjustedDailySales * 7;
  const currentWeekSales = weekCoefficients.reduce((sum, value) => sum + Math.max(value, 0), 0) * adjustedDailySales;
  if (currentWeekSales > 0) {
    const scale = targetWeekSales / currentWeekSales;
    weekCoefficients = weekCoefficients.map((coefficient) => coefficient * scale);
  } else {
    weekCoefficients = [...DEFAULT_WEEK_COEFFICIENTS];
  }
  renderCycleSimulation();
}

function autoAlignDayCycle() {
  const model = getCycleModel();
  const dailySales = (model.grossSales * 12) / 365;
  const slots = getCycleSlots();
  syncDaySalesValues(slots.length, dailySales);
  const adjustedDaySales = daySalesValues.reduce((sum, value) => sum + value, 0);
  if (adjustedDaySales > 0) {
    const scale = dailySales / adjustedDaySales;
    daySalesValues = daySalesValues.map((value) => value * scale);
  } else {
    daySalesValues = buildDefaultDayShares(slots.length).map((share) => dailySales * (share / 100));
  }
  renderCycleSimulation();
}

function autoAlignMonthCycle() {
  const model = getCycleModel();
  const adjustedDailySales = getAdjustedDailySales();
  const targetAnnualSales = adjustedDailySales * 365;
  const currentAnnualSales =
    monthCoefficients.reduce((sum, value) => sum + Math.max(value, 0), 0) * Math.max(model.grossSales, 1);
  if (currentAnnualSales > 0) {
    const scale = targetAnnualSales / currentAnnualSales;
    monthCoefficients = monthCoefficients.map((coefficient) => coefficient * scale);
  } else {
    monthCoefficients = [...DEFAULT_MONTH_COEFFICIENTS];
  }
  renderCycleSimulation();
}

function renderCycleSimulation() {
  const model = getCycleModel();
  renderCycleKpis(model);
  renderDayCycle();
  renderWeekCycle();
  renderMonthCycle();
}

function getStoreModel(store) {
  return calculate(store.assumptions);
}

function getActiveCompareStores() {
  const stores = getStores();
  const ids = activeCompareStoreIds.length ? activeCompareStoreIds : selectedCompareStoreIds;
  return ids.map((storeId) => stores.find((store) => store.id === storeId)).filter(Boolean);
}

function renderCompareStoreList() {
  const stores = getStores();
  if (!outputs.compareStoreList) return;
  if (!stores.length) {
    outputs.compareStoreList.innerHTML = `<div class="compare-empty">还没有保存门店。先在经营模拟中保存一个门店。</div>`;
    outputs.compareSelectionNote.textContent = "暂无可对比门店";
    return;
  }
  outputs.compareStoreList.innerHTML = stores
    .map((store) => {
      const model = getStoreModel(store);
      const payback = model.ebitda > 0 ? model.investment / model.ebitda : Infinity;
      const checked = selectedCompareStoreIds.includes(store.id) ? " checked" : "";
      return `
        <article class="compare-store-item">
          <label class="compare-check">
            <input type="checkbox" value="${escapeHtml(store.id)}"${checked} />
            <span>${escapeHtml(store.name)}</span>
          </label>
          <div class="compare-store-metrics">
            <span>门店类型 <strong>${escapeHtml(store.assumptions.storeType || "标准店")}</strong></span>
            <span>月营收 <strong>${formatMoney(model.grossSales, true)}</strong></span>
            <span>EBITA <strong>${formatMoney(model.ebitda, true)}</strong></span>
            <span>门店利润 <strong>${formatMoney(model.storeProfit, true)}</strong></span>
            <span>回本周期 <strong>${Number.isFinite(payback) ? `${payback.toFixed(1)} 月` : "未回正"}</strong></span>
            <button class="store-delete-button" type="button" data-delete-store-id="${escapeHtml(store.id)}">删除</button>
          </div>
        </article>
      `;
    })
    .join("");
  outputs.compareSelectionNote.textContent =
    selectedCompareStoreIds.length >= 2
      ? `已选择 ${selectedCompareStoreIds.length} 个门店`
      : "选择 2 个以上门店开始对比";
}

function renderComparePnlChart(stores) {
  const items = PNL_ITEMS.filter((item) =>
    ["grossSales", "netRevenue", "cogs", "occupancy", "wages", "deliveryFee", "storeProfit", "ebitda"].includes(item.key),
  );
  const rows = items.map((item) => {
    const values = stores.map((store) => {
      const model = getStoreModel(store);
      const amount = item.value(model);
      const value = comparePnlMode === "ratio" ? amount / Math.max(model.grossSales, 1) : amount;
      return { store, value, amount };
    });
    const max = Math.max(...values.map((entry) => Math.abs(entry.value)), comparePnlMode === "ratio" ? 0.01 : 1);
    return { item, values, max };
  });
  outputs.comparePnlChart.classList.remove("empty-state");
  outputs.comparePnlChart.innerHTML = `
    <div class="compare-matrix" style="--store-count: ${stores.length}">
      <div class="compare-matrix-label"></div>
      ${stores.map((store) => `<div class="compare-matrix-store">${escapeHtml(store.name)}</div>`).join("")}
      ${rows
        .map(
          (row) => `
          <div class="compare-matrix-label">${row.item.label}</div>
          ${row.values
            .map((entry) => {
              const width = Math.max((Math.abs(entry.value) / row.max) * 100, 2);
              const negative = entry.value < 0 ? " negative-text" : "";
              return `
                <div class="compare-matrix-cell number-only">
                  <strong class="${negative}">${comparePnlMode === "ratio" ? formatRate(entry.value) : formatMoney(entry.value, true)}</strong>
                </div>
              `;
            })
            .join("")}
        `,
        )
        .join("")}
    </div>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getCycleSlotsFromState(cycle = {}) {
  const start = parseTimeToMinutes(cycle.openTime || "08:00");
  const rawEnd = parseTimeToMinutes(cycle.closeTime || "22:00");
  const end = rawEnd <= start ? rawEnd + 1440 : rawEnd;
  const slotMinutes = clamp(Number(cycle.slotHours) || 2, 0.5, 6) * 60;
  const slotCount = clamp(Math.ceil((end - start) / slotMinutes), 1, 48);
  return Array.from({ length: slotCount }, (_, index) => {
    const slotStart = start + index * slotMinutes;
    const slotEnd = Math.min(slotStart + slotMinutes, end);
    return `${minutesToTimeLabel(slotStart)}-${minutesToTimeLabel(slotEnd)}`;
  });
}

function getStoreAdjustedDailySales(store) {
  const model = getStoreModel(store);
  const cycle = store.cycle || {};
  if (Array.isArray(cycle.daySalesValues) && cycle.daySalesValues.length) {
    return cycle.daySalesValues.reduce((sum, value) => sum + Math.max(Number(value) || 0, 0), 0);
  }
  return (model.grossSales * 12) / 365;
}

function getStoreCycleSeries(store, mode, labels = null) {
  const model = getStoreModel(store);
  const cycle = store.cycle || {};
  const adjustedDailySales = getStoreAdjustedDailySales(store);
  if (mode === "week") {
    const coefficients =
      Array.isArray(cycle.weekCoefficients) && cycle.weekCoefficients.length === 7
        ? cycle.weekCoefficients.map((value) => Math.max(Number(value) || 0, 0))
        : [...DEFAULT_WEEK_COEFFICIENTS];
    return {
      labels: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
      values: coefficients.map((value) => value * adjustedDailySales),
      unit: "sales",
    };
  }
  if (mode === "month") {
    const coefficients =
      Array.isArray(cycle.monthCoefficients) && cycle.monthCoefficients.length === 12
        ? cycle.monthCoefficients.map((value) => Math.max(Number(value) || 0, 0))
        : [...DEFAULT_MONTH_COEFFICIENTS];
    const monthSales = coefficients.map((coefficient) => coefficient * model.grossSales);
    return {
      labels: Array.from({ length: 12 }, (_, index) => `${index + 1}月`),
      values: monthSales,
      unit: "sales",
    };
  }
  const ownLabels = getCycleSlotsFromState(cycle);
  const shares = buildDefaultDayShares(ownLabels.length);
  const defaultValues = shares.map((share) => adjustedDailySales * (share / 100));
  const sourceValues =
    Array.isArray(cycle.daySalesValues) && cycle.daySalesValues.length
      ? cycle.daySalesValues.map((value) => Math.max(Number(value) || 0, 0))
      : defaultValues;
  const targetLabels = labels || ownLabels;
  return {
    labels: targetLabels,
    values: targetLabels.map((_, index) => sourceValues[index] || 0),
    unit: "sales",
  };
}

function formatCycleCompareValue(value, mode) {
  if (mode === "day") return moneyText(value);
  return `${(value / 10000).toFixed(1)}万`;
}

function getCompareCycleColor(index) {
  return COMPARE_CYCLE_COLORS[index % COMPARE_CYCLE_COLORS.length];
}

function renderCycleCompareChart(stores) {
  const baseSeries = getStoreCycleSeries(stores[0], compareCycleMode);
  const labels = baseSeries.labels;
  const series = stores.map((store, index) => ({
    store,
    color: getCompareCycleColor(index),
    ...getStoreCycleSeries(store, compareCycleMode, labels),
  }));
  const values = series.flatMap((item) => item.values);
  const maxValue = Math.max(...values, 1);
  const gridTicks = [1, 0.66, 0.33].map((ratio) => maxValue * ratio);
  outputs.compareCycleChart.classList.remove("empty-state");
  outputs.compareCycleChart.innerHTML = `
    <div class="compare-cycle-board" style="--label-count: ${labels.length}; --store-count: ${series.length}">
      <div class="compare-cycle-scale">
        ${gridTicks
          .map(
            (tick, index) => `
              <span style="--tick-top: ${index * 33}%">
                <em>${formatCycleCompareValue(tick, compareCycleMode)}</em>
              </span>
            `,
          )
          .join("")}
      </div>
      <div class="compare-cycle-groups">
        ${labels
          .map(
            (label, labelIndex) => `
              <div class="compare-cycle-group">
                <div class="compare-cycle-group-bars">
                  ${series
                    .map((item, storeIndex) => {
                      const value = item.values[labelIndex] || 0;
                      const height = clamp((value / Math.max(maxValue, 1)) * 100, 3, 100);
                      return `
                        <div class="compare-cycle-bar-wrap" style="--bar-height: ${height}%" title="${escapeHtml(item.store.name)} ${escapeHtml(label)}: ${formatCycleCompareValue(value, compareCycleMode)}">
                          <span class="compare-cycle-html-value">${formatCycleCompareValue(value, compareCycleMode)}</span>
                          <span class="compare-cycle-html-column" style="--bar-height: ${height}%; --series-color: ${item.color}"></span>
                        </div>
                      `;
                    })
                    .join("")}
                </div>
                <span class="compare-cycle-html-label">${escapeHtml(label)}</span>
              </div>
            `,
          )
          .join("")}
      </div>
    </div>
    <div class="compare-cycle-legend">
      ${series
        .map(
          (item) => `
            <span><i style="--series-color: ${item.color}"></i>${escapeHtml(item.store.name)}</span>
          `,
        )
        .join("")}
    </div>
  `;
}

function getStoreAbility(store) {
  return normalizeAbility(store.ability);
}

function getAbilityLabels(stores) {
  const labels = [];
  stores.forEach((store) => {
    getStoreAbility(store).forEach((item) => {
      if (!labels.includes(item.label)) labels.push(item.label);
    });
  });
  DEFAULT_ABILITY.forEach((item) => {
    if (labels.length < 3 && !labels.includes(item.label)) labels.push(item.label);
  });
  return labels;
}

function getAbilityScore(store, label) {
  const ability = getStoreAbility(store);
  return ability.find((item) => item.label === label)?.score || 0;
}

function radarPoint(center, radius, index, total, value = 5) {
  const angle = -Math.PI / 2 + (Math.PI * 2 * index) / total;
  const scale = clamp(value / 5, 0, 1);
  return {
    x: center + Math.cos(angle) * radius * scale,
    y: center + Math.sin(angle) * radius * scale,
  };
}

function renderRadarSvg(labels, series, options = {}) {
  const size = options.size || 320;
  const center = size / 2;
  const radius = size * 0.33;
  const labelRadius = radius + 32;
  const labelSize = labels.length > 7 ? 10 : 11;
  const levelPolygons = [1, 2, 3, 4, 5]
    .map((level) => {
      const points = labels
        .map((_, index) => {
          const point = radarPoint(center, radius, index, labels.length, level);
          return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
        })
        .join(" ");
      return `<polygon class="radar-grid-ring" points="${points}"></polygon>`;
    })
    .join("");
  const axes = labels
    .map((label, index) => {
      const outer = radarPoint(center, radius, index, labels.length, 5);
      const labelPoint = radarPoint(center, labelRadius, index, labels.length, 5);
      const anchor = Math.abs(labelPoint.x - center) < 8 ? "middle" : labelPoint.x > center ? "start" : "end";
      return `
        <line class="radar-axis" x1="${center}" y1="${center}" x2="${outer.x.toFixed(2)}" y2="${outer.y.toFixed(2)}"></line>
        <text class="radar-label" x="${labelPoint.x.toFixed(2)}" y="${labelPoint.y.toFixed(2)}" text-anchor="${anchor}" style="font-size: ${labelSize}px">${escapeHtml(label)}</text>
      `;
    })
    .join("");
  const shapes = series
    .map((item, index) => {
      const points = item.scores
        .map((score, scoreIndex) => {
          const point = radarPoint(center, radius, scoreIndex, labels.length, score);
          return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
        })
        .join(" ");
      return `
        <polygon class="radar-shape" points="${points}" style="--series-color: ${item.color}; --shape-opacity: ${index === 0 && series.length === 1 ? 0.18 : 0.1}"></polygon>
        <polyline class="radar-line" points="${points} ${points.split(" ")[0]}" style="--series-color: ${item.color}"></polyline>
        ${item.scores
          .map((score, scoreIndex) => {
            const point = radarPoint(center, radius, scoreIndex, labels.length, score);
            return `<circle class="radar-dot" cx="${point.x.toFixed(2)}" cy="${point.y.toFixed(2)}" r="3" style="--series-color: ${item.color}"></circle>`;
          })
          .join("")}
      `;
    })
    .join("");
  return `
    <svg class="radar-svg" viewBox="0 0 ${size} ${size}" role="img" aria-label="能力雷达图">
      ${levelPolygons}
      ${axes}
      ${shapes}
      <text class="radar-center" x="${center}" y="${center + 4}" text-anchor="middle">${escapeHtml(options.centerLabel || "")}</text>
    </svg>
  `;
}

function renderAbilityModel(stores) {
  if (!outputs.abilityModel) return;
  if (stores.length < 2) {
    outputs.abilityModel.classList.add("empty-state");
    outputs.abilityModel.textContent = "请选择多个门店后点击对比";
    return;
  }
  outputs.abilityModel.classList.remove("empty-state");
  const allLabels = getAbilityLabels(stores);
  const combinedSeries = stores.map((store, index) => ({
    name: store.name,
    color: COMPARE_COLORS[index % COMPARE_COLORS.length],
    scores: allLabels.map((label) => getAbilityScore(store, label)),
  }));
  outputs.abilityModel.innerHTML = `
    <section class="ability-composite">
      <div>
        <p class="eyebrow">COMBINED RADAR</p>
        <h3>综合能力雷达</h3>
      </div>
      <div class="ability-radar-wrap">
        ${renderRadarSvg(allLabels, combinedSeries, { size: 430, centerLabel: "综合" })}
      </div>
      <div class="ability-legend">
        ${combinedSeries
          .map((item) => `<span><i style="--series-color: ${item.color}"></i>${escapeHtml(item.name)}</span>`)
          .join("")}
      </div>
    </section>
    <section class="ability-store-grid">
      ${stores
        .map((store, storeIndex) => {
          const ability = getStoreAbility(store);
          const color = COMPARE_COLORS[storeIndex % COMPARE_COLORS.length];
          return `
            <article class="ability-store-card" data-store-id="${escapeHtml(store.id)}">
              <div class="ability-card-head">
                <div>
                  <p class="eyebrow">STORE RADAR</p>
                  <h3>${escapeHtml(store.name)}</h3>
                </div>
                <button class="ghost-button ability-add-tag" type="button" data-store-id="${escapeHtml(store.id)}">增加标签</button>
              </div>
              ${renderRadarSvg(
                ability.map((item) => item.label),
                [{ name: store.name, color, scores: ability.map((item) => item.score) }],
                { centerLabel: store.name },
              )}
              <div class="ability-editor">
                ${ability
                  .map(
                    (item, index) => `
                      <div class="ability-row">
                        <input class="ability-label-input" data-store-id="${escapeHtml(store.id)}" data-index="${index}" value="${escapeHtml(item.label)}" aria-label="能力标签" />
                        <input class="ability-score-input" data-store-id="${escapeHtml(store.id)}" data-index="${index}" type="range" min="0" max="5" step="0.1" value="${item.score}" aria-label="${escapeHtml(item.label)}评分" />
                        <strong>${Number(item.score).toFixed(1)}</strong>
                        <button class="ability-delete-tag" type="button" data-store-id="${escapeHtml(store.id)}" data-index="${index}"${ability.length <= 3 ? " disabled" : ""}>删除</button>
                      </div>
                    `,
                  )
                  .join("")}
              </div>
            </article>
          `;
        })
        .join("")}
    </section>
  `;
  updateAllRangeProgress(outputs.abilityModel);
}

function updateStoreAbility(storeId, updater, shouldRender = true) {
  const stores = getStores();
  const index = stores.findIndex((store) => store.id === storeId);
  if (index < 0) return;
  const current = getStoreAbility(stores[index]);
  stores[index] = {
    ...stores[index],
    ability: normalizeAbility(updater(current.map((item) => ({ ...item })))),
    savedAt: new Date().toISOString(),
  };
  setStores(stores);
  if (shouldRender) renderAbilityModel(getActiveCompareStores());
}

function createLocationInputRow(overrides = {}) {
  return {
    id: overrides.id || `location-row-${Date.now()}-${Math.round(Math.random() * 10000)}`,
    city: "北京",
    storeId: overrides.storeId || "",
    name: overrides.name || "",
    address: overrides.address || "",
    x: Number.isFinite(Number(overrides.x)) ? Number(overrides.x) : null,
    y: Number.isFinite(Number(overrides.y)) ? Number(overrides.y) : null,
  };
}

function ensureLocationInputRows() {
  if (!locationInputRows.length) {
    locationInputRows = [createLocationInputRow()];
  }
}

function hashText(value) {
  return [...String(value || "")].reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 7), 0);
}

function getLocationPosition(city, address, name = "") {
  const anchor = CITY_ANCHORS["北京"];
  const hash = hashText(`北京${address}${name}`);
  const offsetX = ((hash % 37) - 18) * 0.72;
  const offsetY = (((Math.floor(hash / 37) % 31) - 15) * 0.72);
  return {
    x: clamp(Number((anchor.x + offsetX).toFixed(1)), 8, 92),
    y: clamp(Number((anchor.y + offsetY).toFixed(1)), 10, 88),
  };
}

function getRowById(rowId) {
  return locationInputRows.find((row) => row.id === rowId) || null;
}

function normalizeLocationState(rawState = {}) {
  const tags = Array.isArray(rawState.tags)
    ? rawState.tags.map((tag) => String(tag || "").trim()).filter(Boolean)
    : [];
  const normalizedTags = [...new Set(tags.length ? tags : DEFAULT_LOCATION_TAGS)].slice(0, 10);
  DEFAULT_LOCATION_TAGS.forEach((tag) => {
    if (normalizedTags.length < 3 && !normalizedTags.includes(tag)) normalizedTags.push(tag);
  });
  const locations = Array.isArray(rawState.locations)
    ? rawState.locations
        .map((location, index) => {
          if (!location || typeof location !== "object") return null;
          const city = "北京";
          const storeId = String(location.storeId || "").trim();
          const name = String(location.name || "").trim() || `区位 ${index + 1}`;
          const address = String(location.address || "").trim();
          if (!address) return null;
          const position =
            Number.isFinite(Number(location.x)) && Number.isFinite(Number(location.y))
              ? { x: Number(location.x), y: Number(location.y) }
              : getLocationPosition(city, address, name);
          const scores = {};
          normalizedTags.forEach((tag) => {
            scores[tag] = clamp(Number(location.scores?.[tag]) || scoreLocation(address, tag, index), 0, 5);
          });
          return {
            id: location.id || `location-${Date.now()}-${index}`,
            city,
            storeId,
            name,
            address,
            x: position.x,
            y: position.y,
            scores,
            savedAt: location.savedAt || new Date().toISOString(),
          };
        })
        .filter(Boolean)
    : [];
  return {
    tags: normalizedTags.length >= 3 ? normalizedTags : [...DEFAULT_LOCATION_TAGS],
    locations,
    coverageRadius: clamp(Number(rawState.coverageRadius) || 2, 1, 5),
    coverageVisible: Boolean(rawState.coverageVisible),
  };
}

function loadLocationState() {
  try {
    const raw = storageGet(LOCATION_STORAGE_KEY);
    locationState = normalizeLocationState(raw ? JSON.parse(raw) : locationState);
    locationInputRows = locationState.locations.length
      ? locationState.locations.map((location) =>
          createLocationInputRow({
            id: `location-row-${location.id}`,
            city: location.city,
            storeId: location.storeId,
            name: location.name,
            address: location.address,
            x: location.x,
            y: location.y,
          }),
        )
      : [createLocationInputRow()];
  } catch (error) {
    console.warn("Location state could not be loaded.", error);
    locationState = normalizeLocationState(locationState);
    ensureLocationInputRows();
  }
}

function saveLocationState() {
  locationState = normalizeLocationState(locationState);
  storageSet(LOCATION_STORAGE_KEY, JSON.stringify(locationState));
}

function renderLocationInputRows() {
  if (!outputs.locationInputRows) return;
  ensureLocationInputRows();
  const stores = getStores();
  const storeOptions = stores
    .map((store) => `<option value="${escapeHtml(store.id)}">${escapeHtml(store.name)}</option>`)
    .join("");
  outputs.locationInputRows.innerHTML = locationInputRows
    .map(
      (row, index) => `
        <div class="location-input-row" data-location-row-id="${escapeHtml(row.id)}">
          <select class="field-select location-store-select" data-location-store-row="${escapeHtml(row.id)}" aria-label="目标门店">
            <option value="">选择门店</option>
            ${storeOptions}
          </select>
          <button class="location-address-button" type="button" data-location-address-row="${escapeHtml(row.id)}">
            <span>${escapeHtml(row.address || "定位地址")}</span>
          </button>
          <button class="location-row-delete" type="button" data-location-row-delete="${escapeHtml(row.id)}"${locationInputRows.length <= 1 ? " disabled" : ""}>删除</button>
        </div>
      `,
    )
    .join("");
  locationInputRows.forEach((row) => {
    const select = outputs.locationInputRows.querySelector(`.location-store-select[data-location-store-row="${CSS.escape(row.id)}"]`);
    if (select) select.value = row.storeId || "";
  });
}

function updateLocationRow(rowId, updates) {
  locationInputRows = locationInputRows.map((row) => (row.id === rowId ? { ...row, ...updates } : row));
}

function applyStoreToLocationRow(rowId, storeId) {
  const store = getStoreById(storeId);
  if (!store) {
    updateLocationRow(rowId, { storeId: "", name: "", address: "", x: null, y: null });
    return;
  }
  const address = store.locationAddress || "";
  const position = address ? getLocationPosition("北京", address, store.name) : { x: null, y: null };
  updateLocationRow(rowId, {
    storeId: store.id,
    name: store.name,
    address,
    x: position.x,
    y: position.y,
  });
}

function getAddressFallback(row) {
  const name = row.name?.trim() || "候选区位";
  return `北京${name}核心商圈`;
}

function updateAddressPreview() {
  if (!controls.locationAddressPreview || !controls.locationAddressSearch) return;
  const row = getRowById(pendingAddressRowId);
  if (!row) return;
  const address = controls.locationAddressSearch.value.trim() || getAddressFallback(row);
  const position = getLocationPosition("北京", address, row.name);
  controls.locationAddressPreview.innerHTML = `
    <div class="address-preview-map">
      <span style="--pin-x: ${position.x}%; --pin-y: ${position.y}%"></span>
    </div>
    <div>
      <strong>${escapeHtml(address)}</strong>
      <p>北京 · 预计坐标 ${position.x.toFixed(1)}, ${position.y.toFixed(1)}</p>
    </div>
  `;
}

function openLocationAddressModal(rowId) {
  const row = getRowById(rowId);
  if (!row) return;
  pendingAddressRowId = rowId;
  controls.locationAddressSearch.value = row.address || getAddressFallback(row);
  updateAddressPreview();
  controls.locationAddressModal.hidden = false;
  controls.locationAddressSearch.focus();
  controls.locationAddressSearch.select();
}

function closeLocationAddressModal() {
  pendingAddressRowId = "";
  controls.locationAddressModal.hidden = true;
}

function confirmLocationAddress() {
  const row = getRowById(pendingAddressRowId);
  if (!row) return;
  const address = controls.locationAddressSearch.value.trim() || getAddressFallback(row);
  const position = getLocationPosition("北京", address, row.name);
  updateLocationRow(row.id, { address, x: position.x, y: position.y });
  syncLocationStateFromRows();
  closeLocationAddressModal();
  renderLocationAnalysis();
  flashButton(controls.locationAnalyze, "已定位", "saved", 700);
}

function scoreLocation(address, tag, seed = 0) {
  const text = `${address} ${tag}`;
  const base =
    [...text].reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 3), 0) % 180;
  let score = 2.2 + base / 90;
  const keywordBoosts = [
    { words: ["地铁", "站", "交通", "枢纽"], tags: ["交通", "客流"], boost: 0.8 },
    { words: ["商场", "购物", "mall", "广场", "中心"], tags: ["客流", "品牌", "目标"], boost: 0.7 },
    { words: ["大学", "学校", "园区", "写字楼", "办公"], tags: ["目标", "外卖", "客流"], boost: 0.55 },
    { words: ["社区", "住宅", "公寓"], tags: ["复购", "目标", "租金"], boost: 0.45 },
    { words: ["国贸", "中关村", "陆家嘴", "太古里", "万象城"], tags: ["品牌", "客流", "消费"], boost: 0.9 },
  ];
  keywordBoosts.forEach((rule) => {
    if (rule.words.some((word) => text.toLowerCase().includes(word.toLowerCase()))) {
      if (rule.tags.some((word) => tag.includes(word))) score += rule.boost;
    }
  });
  if (tag.includes("竞品") || tag.includes("风险")) score = 5.2 - score;
  if (tag.includes("租金") && /商场|mall|核心|国贸|太古里|万象城/i.test(address)) score -= 0.45;
  return clamp(Number((score + seed * 0.07).toFixed(1)), 0, 5);
}

function getLocationAnalysis(location) {
  const tags = locationState.tags;
  const scores = tags.map((tag) => Number(location.scores?.[tag]) || 0);
  const average = scores.reduce((sum, score) => sum + score, 0) / Math.max(scores.length, 1);
  const rank =
    average >= 4.2 ? "强势优先" : average >= 3.5 ? "稳健推进" : average >= 2.8 ? "谨慎验证" : "暂缓观察";
  const address = location.address;
  const cityPrefix = "北京市场中，";
  const profile = /商场|购物|mall|广场|中心/i.test(address)
    ? `${cityPrefix}商业体客流集中，适合用标准化门店承接即时消费和品牌曝光。`
    : /地铁|站|枢纽|交通/i.test(address)
      ? `${cityPrefix}交通节点具备高频通勤流量，适合强调便捷购买和外带效率。`
      : /社区|住宅|公寓/i.test(address)
        ? `${cityPrefix}社区型区位更依赖复购和熟客维护，适合打造稳定日常消费。`
        : /大学|学校|园区|写字楼|办公/i.test(address)
          ? `${cityPrefix}办公与校园客群明确，午后与工作日节律值得重点建模。`
          : `${cityPrefix}候选区位具备基础商圈价值，建议结合客群、租金和竞品进一步验证。`;
  const strongest = tags
    .map((tag, index) => ({ tag, score: scores[index] }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.tag)
    .join("、");
  const weakest = tags
    .map((tag, index) => ({ tag, score: scores[index] }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 2)
    .map((item) => item.tag)
    .join("、");
  return {
    average,
    rank,
    profile,
    value: `综合看，${strongest || "核心指标"}表现更突出，适合用于判断消费连锁开店后的首店吸引力与复购潜力。`,
    risk: `${weakest || "低分项"}需要线下复核，重点观察租金压力、竞品密度与全天候客流稳定性。`,
  };
}

function renderLocationTags() {
  if (!outputs.locationTagList) return;
  outputs.locationTagList.innerHTML = locationState.tags
    .map(
      (tag, index) => `
        <span class="location-tag-chip">
          ${escapeHtml(tag)}
          <button type="button" data-location-tag-delete="${index}"${locationState.tags.length <= 3 ? " disabled" : ""}>×</button>
        </span>
      `,
    )
    .join("");
}

function updateCoverageRadiusButton() {
  if (!controls.locationCoverageOpen) return;
  controls.locationCoverageOpen.textContent = `覆盖半径 ${locationState.coverageRadius || 2}km`;
}

function renderBeijingMapLayer() {
  return `
    <div class="beijing-map-layer" aria-hidden="true">
      <span class="beijing-ring beijing-ring-outer"></span>
      <span class="beijing-ring beijing-ring-middle"></span>
      <span class="beijing-ring beijing-ring-inner"></span>
      <span class="beijing-axis beijing-axis-eastwest"></span>
      <span class="beijing-axis beijing-axis-northsouth"></span>
      ${BEIJING_MAP_POINTS.map(
        (point) => `<span class="beijing-district" style="--district-x: ${point.x}%; --district-y: ${point.y}%">${point.label}</span>`,
      ).join("")}
      ${BEIJING_DETAIL_POINTS.map(
        (point) => `<span class="beijing-area" style="--district-x: ${point.x}%; --district-y: ${point.y}%">${point.label}</span>`,
      ).join("")}
    </div>
  `;
}

function mapKmToCoordinate(km) {
  return 50 + (Number(km) / (BEIJING_MAP_WIDTH_KM / 2)) * 50;
}

function renderMapDistanceScale() {
  const xTicks = [-20, -10, 0, 10, 20];
  const yTicks = [-15, 0, 15];
  const formatTick = (km) => (km === 0 ? "0km" : `${km > 0 ? "+" : ""}${km}km`);
  return `
    <div class="map-distance-scale" aria-hidden="true">
      ${xTicks
        .map(
          (km) => `
            <span class="map-distance-tick x" style="--tick-x: ${getMapVisualCoordinate(mapKmToCoordinate(km))}%">
              <i></i><b>${formatTick(km)}</b>
            </span>
          `,
        )
        .join("")}
      ${yTicks
        .map(
          (km) => `
            <span class="map-distance-tick y" style="--tick-y: ${getMapVisualCoordinate(mapKmToCoordinate(km))}%">
              <i></i><b>${formatTick(km)}</b>
            </span>
          `,
        )
        .join("")}
    </div>
  `;
}

function getMapVisualCoordinate(value) {
  return 50 + (Number(value) - 50) * locationMapZoom;
}

function getMapRawCoordinate(value) {
  return 50 + (Number(value) - 50) / locationMapZoom;
}

function getCoverageDiameterPercent(radius) {
  return ((radius * 2) / BEIJING_MAP_WIDTH_KM) * 100 * locationMapZoom;
}

function renderLocationMap() {
  if (!outputs.locationMap) return;
  updateCoverageRadiusButton();
  if (!locationState.locations.length) {
    outputs.locationMap.innerHTML = `
      <div class="location-map-empty">
        <strong>Location Map</strong>
        <span>加入区位后，这里会显示候选点位与商圈判断。</span>
      </div>
    `;
    return;
  }
  const radius = locationState.coverageRadius || 2;
  const coverageSize = getCoverageDiameterPercent(radius);
  const rawCoverageSize = ((radius * 2) / BEIJING_MAP_WIDTH_KM) * 100;
  const overlaps = [];
  if (locationState.coverageVisible) {
    locationState.locations.forEach((current, currentIndex) => {
      locationState.locations.slice(currentIndex + 1).forEach((next) => {
        const dx = current.x - next.x;
        const dy = current.y - next.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < rawCoverageSize * 0.96) {
          overlaps.push({
            x: getMapVisualCoordinate((current.x + next.x) / 2),
            y: getMapVisualCoordinate((current.y + next.y) / 2),
            size: Math.max(4, coverageSize * 0.42),
          });
        }
      });
    });
  }
  outputs.locationMap.innerHTML = `
    <div class="location-map-grid" style="--map-zoom: ${locationMapZoom}; --label-scale: ${1 / locationMapZoom}; --detail-opacity: ${locationMapZoom >= 1.55 ? 1 : 0}; --grid-size: ${44 * locationMapZoom}px">
      ${renderBeijingMapLayer()}
      ${renderMapDistanceScale()}
      ${locationState.coverageVisible
        ? locationState.locations
            .map(
              (location) => {
                const visualX = getMapVisualCoordinate(location.x);
                const visualY = getMapVisualCoordinate(location.y);
                return `
                  <span class="location-coverage-circle" data-location-coverage="${escapeHtml(location.id)}" style="--pin-x: ${visualX}%; --pin-y: ${visualY}%; --coverage-size: ${coverageSize}%"></span>
                `;
              },
            )
            .join("")
        : ""}
      ${overlaps
        .map(
          (overlap) => `
            <span class="location-coverage-overlap" style="--pin-x: ${overlap.x}%; --pin-y: ${overlap.y}%; --overlap-size: ${overlap.size}%"></span>
          `,
        )
        .join("")}
      ${locationState.locations
        .map((location, index) => {
          const analysis = getLocationAnalysis(location);
          const visualX = getMapVisualCoordinate(location.x);
          const visualY = getMapVisualCoordinate(location.y);
          return `
            <article class="location-map-pin" data-location-pin="${escapeHtml(location.id)}" style="--pin-x: ${visualX}%; --pin-y: ${visualY}%; --series-color: ${COMPARE_COLORS[index % COMPARE_COLORS.length]}">
              <span>${index + 1}</span>
              <strong>${escapeHtml(location.name)}</strong>
              <small>北京 · ${analysis.rank}</small>
            </article>
          `;
        })
        .join("")}
    </div>
  `;
}

function renderLocationRadar() {
  if (!outputs.locationRadar) return;
  if (!locationState.locations.length) {
    outputs.locationRadar.classList.add("empty-state");
    outputs.locationRadar.textContent = "请先加入一个区位";
    return;
  }
  outputs.locationRadar.classList.remove("empty-state");
  const series = locationState.locations.map((location, index) => ({
    name: location.name,
    color: COMPARE_COLORS[index % COMPARE_COLORS.length],
    scores: locationState.tags.map((tag) => Number(location.scores?.[tag]) || 0),
  }));
  outputs.locationRadar.innerHTML = `
    <div class="location-radar-shell">
      <section class="ability-composite location-composite-radar">
        <div>
          <p class="eyebrow">COMBINED RADAR</p>
          <h3>综合能力雷达</h3>
        </div>
        <div class="ability-radar-wrap">
          ${renderRadarSvg(locationState.tags, series, { size: 430, centerLabel: "选址" })}
        </div>
        <div class="ability-legend">
          ${series.map((item) => `<span><i style="--series-color: ${item.color}"></i>${escapeHtml(item.name)}</span>`).join("")}
        </div>
      </section>
      <section class="location-radar-grid">
        ${locationState.locations
          .map((location, index) => {
            const color = COMPARE_COLORS[index % COMPARE_COLORS.length];
            const scores = locationState.tags.map((tag) => Number(location.scores?.[tag]) || 0);
            return `
              <article class="ability-store-card location-radar-card" data-location-id="${escapeHtml(location.id)}">
                <div class="ability-card-head">
                  <div>
                    <p class="eyebrow">SITE RADAR</p>
                    <h3>${escapeHtml(location.name)}</h3>
                  </div>
                </div>
                ${renderRadarSvg(locationState.tags, [{ name: location.name, color, scores }], { centerLabel: location.name })}
                <div class="ability-editor">
                  ${locationState.tags
                    .map((tag) => {
                      const score = Number(location.scores?.[tag]) || 0;
                      return `
                        <div class="ability-row location-score-row">
                          <input class="ability-label-input" value="${escapeHtml(tag)}" readonly aria-label="评估标签" />
                          <input class="ability-score-input location-score-input" data-location-id="${escapeHtml(location.id)}" data-location-tag="${escapeHtml(tag)}" type="range" min="0" max="5" step="0.1" value="${score}" aria-label="${escapeHtml(tag)}评分" />
                          <strong>${score.toFixed(1)}</strong>
                        </div>
                      `;
                    })
                    .join("")}
                </div>
              </article>
            `;
          })
          .join("")}
      </section>
    </div>
  `;
  updateAllRangeProgress(outputs.locationRadar);
}

function renderLocationCards() {
  if (!outputs.locationCards) return;
  if (!locationState.locations.length) {
    outputs.locationCards.classList.add("empty-state");
    outputs.locationCards.textContent = "输入地址后加入分析";
    return;
  }
  outputs.locationCards.classList.remove("empty-state");
  outputs.locationCards.innerHTML = locationState.locations
    .map((location, index) => {
      const analysis = getLocationAnalysis(location);
      return `
        <article class="location-card" style="--series-color: ${COMPARE_COLORS[index % COMPARE_COLORS.length]}">
          <div class="location-card-head">
            <span>${index + 1}</span>
            <div>
              <h3>${escapeHtml(location.name)}</h3>
              <p>北京 · ${escapeHtml(location.address)}</p>
            </div>
            <button class="location-remove" type="button" data-location-remove="${escapeHtml(location.id)}">删除</button>
          </div>
          <div class="location-score-line">
            <strong>${analysis.average.toFixed(1)}</strong>
            <span>${analysis.rank}</span>
          </div>
          <p>${analysis.profile}</p>
          <p>${analysis.value}</p>
          <p>${analysis.risk}</p>
          <div class="location-score-list">
            ${locationState.tags
              .map((tag) => `<span>${escapeHtml(tag)} <strong>${(Number(location.scores?.[tag]) || 0).toFixed(1)}</strong></span>`)
              .join("")}
          </div>
        </article>
      `;
    })
    .join("");
}

function getCoverageRawRadiusPercent() {
  return ((locationState.coverageRadius || 2) / BEIJING_MAP_WIDTH_KM) * 100;
}

function getLocationInterferenceRatio(location) {
  const otherLocations = locationState.locations.filter((item) => item.id !== location.id);
  if (!otherLocations.length) return 0;
  const radius = getCoverageRawRadiusPercent();
  const samples = 27;
  let covered = 0;
  let overlapped = 0;
  for (let row = 0; row < samples; row += 1) {
    for (let column = 0; column < samples; column += 1) {
      const x = location.x - radius + ((radius * 2 * column) / (samples - 1));
      const y = location.y - radius + ((radius * 2 * row) / (samples - 1));
      const ownDistance = Math.sqrt((x - location.x) ** 2 + (y - location.y) ** 2);
      if (ownDistance > radius) continue;
      covered += 1;
      if (otherLocations.some((other) => Math.sqrt((x - other.x) ** 2 + (y - other.y) ** 2) <= radius)) {
        overlapped += 1;
      }
    }
  }
  return covered ? overlapped / covered : 0;
}

function getPaybackText(model) {
  if (!model || model.ebitda <= 0) return "未回正";
  return `${(model.investment / model.ebitda).toFixed(1)} 月`;
}

function getInterferenceRow(location) {
  let row = locationInterferenceRows.find((item) => item.locationId === location.id);
  if (row) return row;
  const matchingStore = getStoreById(location.storeId) || getStores().find((store) => store.name === location.name);
  const matchingModel = matchingStore ? calculate(matchingStore.assumptions) : null;
  row = {
    locationId: location.id,
    storeId: matchingStore?.id || "",
    revenue: matchingModel?.grossSales || 0,
    ebitda: matchingModel?.ebitda || 0,
    storeProfit: matchingModel?.storeProfit || 0,
    payback: matchingModel?.ebitda > 0 ? matchingModel.investment / matchingModel.ebitda : 0,
    interferenceRatio: null,
  };
  locationInterferenceRows.push(row);
  return row;
}

function getInterferenceStoreModel(row) {
  const store = getStoreById(row.storeId);
  if (!store) return null;
  return calculate(store.assumptions);
}

function getInterferenceSimulation(location) {
  const row = getInterferenceRow(location);
  const store = getStoreById(row.storeId);
  const baseModel = getInterferenceStoreModel(row);
  const isSavedStore = Boolean(store && baseModel);
  const originalRevenue = isSavedStore ? baseModel.grossSales : Math.max(Number(row.revenue) || 0, 0);
  const mapInterferenceRatio = getLocationInterferenceRatio(location);
  const hasManualInterference =
    row.interferenceRatio !== null &&
    row.interferenceRatio !== undefined &&
    row.interferenceRatio !== "" &&
    Number.isFinite(Number(row.interferenceRatio));
  const appliedInterferenceRatio = clamp(
    hasManualInterference ? Number(row.interferenceRatio) : mapInterferenceRatio,
    0,
    1,
  );
  const interferenceDelta = appliedInterferenceRatio - mapInterferenceRatio;
  const salesLoss = originalRevenue * (appliedInterferenceRatio / 2);
  const adjustedRevenue = Math.max(originalRevenue - salesLoss, 0);
  const lossRate = originalRevenue ? salesLoss / originalRevenue : 0;
  let adjustedModel = null;
  if (isSavedStore) {
    const denominator = Math.max(baseModel.ticket * baseModel.operatingDays, 1);
    adjustedModel = calculate({
      ...store.assumptions,
      dailyOrders: adjustedRevenue / denominator,
    });
  }
  return {
    row,
    store,
    isSavedStore,
    originalRevenue,
    mapInterferenceRatio,
    appliedInterferenceRatio,
    interferenceDelta,
    salesLoss,
    adjustedRevenue,
    lossRate,
    baseModel,
    adjustedModel,
  };
}

function formatMetricWithMargin(value, denominator) {
  if (!Number.isFinite(value)) return "—";
  return `${formatMoney(value, true)} / ${formatRate(denominator ? value / denominator : 0)}`;
}

function formatMetricDelta(value, rateValue = null, suffix = "") {
  const amount = Number(value) || 0;
  const formatted = suffix ? `${amount >= 0 ? "+" : ""}${amount.toFixed(1)}${suffix}` : formatSignedMoney(amount);
  const rateText = Number.isFinite(Number(rateValue)) ? ` / ${formatSignedRate(rateValue)}` : "";
  return `<em class="${amount < 0 ? "negative-text" : "positive-text"}">${formatted}${rateText}</em>`;
}

function formatInterferenceDelta(value) {
  const pct = (Number(value) || 0) * 100;
  return `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}pct`;
}

function formatPaybackChange(value) {
  if (!Number.isFinite(value)) return "";
  return `<em class="${value > 0 ? "negative-text" : "positive-text"}">${value >= 0 ? "+" : ""}${value.toFixed(1)}月</em>`;
}

function renderInterferenceOriginalControl(locationId, key, value, suffix = "") {
  return `
    <input
      class="interference-number-input"
      data-interference-field="${key}"
      data-location-id="${escapeHtml(locationId)}"
      type="number"
      value="${Number.isFinite(Number(value)) ? Number(value).toFixed(key === "payback" ? 1 : 0) : 0}"
    />
    ${suffix ? `<span>${suffix}</span>` : ""}
  `;
}

function renderLocationInterference() {
  if (!outputs.locationInterferenceBody) return;
  if (!locationState.locations.length) {
    outputs.locationInterferenceBody.innerHTML = `<div class="empty-state">请先在区位地图中加入区位</div>`;
    return;
  }
  const stores = getStores();
  const storeOptions = stores
    .map((store) => `<option value="${escapeHtml(store.id)}">${escapeHtml(store.name)}</option>`)
    .join("");
  outputs.locationInterferenceBody.innerHTML = locationState.locations
    .map((location, index) => {
      const simulation = getInterferenceSimulation(location);
      const row = simulation.row;
      const originalEbitda = simulation.isSavedStore ? simulation.baseModel.ebitda : Number(row.ebitda) || 0;
      const originalProfit = simulation.isSavedStore ? simulation.baseModel.storeProfit : Number(row.storeProfit) || 0;
      const originalPaybackValue = simulation.isSavedStore
        ? simulation.baseModel.ebitda > 0
          ? simulation.baseModel.investment / simulation.baseModel.ebitda
          : Infinity
        : Number(row.payback) || 0;
      const adjustedPaybackValue = simulation.adjustedModel?.ebitda > 0
        ? simulation.adjustedModel.investment / simulation.adjustedModel.ebitda
        : Infinity;
      const originalPayback = simulation.isSavedStore ? getPaybackText(simulation.baseModel) : `${originalPaybackValue.toFixed(1)} 月`;
      const adjustedRevenueCell = `${formatMoney(simulation.adjustedRevenue, true)}${formatMetricDelta(-simulation.salesLoss, -simulation.lossRate)}`;
      const adjustedEbitda = simulation.adjustedModel
        ? `${formatMetricWithMargin(simulation.adjustedModel.ebitda, simulation.adjustedModel.netRevenue)}${formatMetricDelta(simulation.adjustedModel.ebitda - originalEbitda, simulation.adjustedModel.grossSales ? (simulation.adjustedModel.ebitda - originalEbitda) / simulation.adjustedModel.grossSales : 0)}`
        : "手动数据不重算";
      const adjustedProfit = simulation.adjustedModel
        ? `${formatMetricWithMargin(simulation.adjustedModel.storeProfit, simulation.adjustedModel.grossSales)}${formatMetricDelta(simulation.adjustedModel.storeProfit - originalProfit, simulation.adjustedModel.grossSales ? (simulation.adjustedModel.storeProfit - originalProfit) / simulation.adjustedModel.grossSales : 0)}`
        : "手动数据不重算";
      const adjustedPayback = simulation.adjustedModel
        ? `${getPaybackText(simulation.adjustedModel)}${formatPaybackChange(adjustedPaybackValue - originalPaybackValue)}`
        : "—";
      return `
        <article class="interference-card" data-location-id="${escapeHtml(location.id)}">
          <div class="interference-card-head">
            <div>
              <p class="eyebrow">SITE ${index + 1}</p>
              <h3>${escapeHtml(location.name)}</h3>
              <span>图示干扰 ${formatRate(simulation.mapInterferenceRatio)} · 覆盖半径 ${locationState.coverageRadius || 2}km</span>
            </div>
            <select class="field-select interference-store-select" data-location-id="${escapeHtml(location.id)}">
              <option value="">手动输入</option>
              ${storeOptions}
            </select>
          </div>
          <div class="interference-grid">
            <span class="interference-grid-head">指标</span>
            <span class="interference-grid-head">原数据</span>
            <span class="interference-grid-head">干扰后数据</span>

            <span>收入</span>
            <strong>${simulation.isSavedStore ? formatMoney(simulation.originalRevenue, true) : renderInterferenceOriginalControl(location.id, "revenue", row.revenue)}</strong>
            <strong>${adjustedRevenueCell}</strong>

            <span>EBITA</span>
            <strong>${simulation.isSavedStore ? formatMetricWithMargin(originalEbitda, simulation.baseModel.netRevenue) : renderInterferenceOriginalControl(location.id, "ebitda", row.ebitda, `/ ${formatRate(simulation.originalRevenue ? originalEbitda / simulation.originalRevenue : 0)}`)}</strong>
            <strong>${adjustedEbitda}</strong>

            <span>门店利润</span>
            <strong>${simulation.isSavedStore ? formatMetricWithMargin(originalProfit, simulation.baseModel.grossSales) : renderInterferenceOriginalControl(location.id, "storeProfit", row.storeProfit, `/ ${formatRate(simulation.originalRevenue ? originalProfit / simulation.originalRevenue : 0)}`)}</strong>
            <strong>${adjustedProfit}</strong>

            <span>回本周期</span>
            <strong>${simulation.isSavedStore ? originalPayback : renderInterferenceOriginalControl(location.id, "payback", row.payback, "月")}</strong>
            <strong>${adjustedPayback}</strong>

            <span>干扰假设</span>
            <strong>图示 ${formatRate(simulation.mapInterferenceRatio)}</strong>
            <strong class="interference-manual-cell">
              <span>
                <input class="interference-ratio-number-input" data-location-id="${escapeHtml(location.id)}" type="number" min="0" max="100" step="0.1" value="${(simulation.appliedInterferenceRatio * 100).toFixed(1)}" />
                <b>%</b>
              </span>
              <small>偏离 ${formatInterferenceDelta(simulation.interferenceDelta)}</small>
            </strong>

            <span>销售减损</span>
            <strong>${formatRate(simulation.appliedInterferenceRatio)} × 1/2</strong>
            <strong class="negative-text">-${formatMoney(simulation.salesLoss, true)} / -${formatRate(simulation.lossRate)}</strong>
          </div>
        </article>
      `;
    })
    .join("");
  locationState.locations.forEach((location) => {
    const row = getInterferenceRow(location);
    const select = outputs.locationInterferenceBody.querySelector(`.interference-store-select[data-location-id="${CSS.escape(location.id)}"]`);
    if (select) select.value = row.storeId;
  });
  updateAllRangeProgress(outputs.locationInterferenceBody);
}

function openLocationInterferenceModal() {
  locationInterferenceRows = locationState.locations.map((location) => {
    const row = getInterferenceRow(location);
    row.interferenceRatio = null;
    return row;
  });
  renderLocationInterference();
  controls.locationInterferenceModal.hidden = false;
  controls.locationInterferenceModal.querySelector(".modal-card")?.scrollTo(0, 0);
}

function closeLocationInterferenceModal() {
  controls.locationInterferenceModal.hidden = true;
}

function buildLocationFromRow(row, index = 0) {
  const store = getStoreById(row.storeId);
  const name = store?.name || row.name?.trim() || `区位 ${index + 1}`;
  const address = row.address?.trim() || getAddressFallback({ ...row, name });
  const position =
    Number.isFinite(Number(row.x)) && Number.isFinite(Number(row.y))
      ? { x: Number(row.x), y: Number(row.y) }
      : getLocationPosition("北京", address, name);
  const existing = locationState.locations.find(
    (location) => (row.storeId && location.storeId === row.storeId) || location.name === name || location.address === address,
  );
  const scores = {};
  locationState.tags.forEach((tag, tagIndex) => {
    scores[tag] = clamp(Number(existing?.scores?.[tag]) || scoreLocation(`北京${address}`, tag, tagIndex), 0, 5);
  });
  return {
    id: existing?.id || `location-${Date.now()}-${index}-${Math.round(Math.random() * 10000)}`,
    city: "北京",
    storeId: row.storeId || store?.id || "",
    name,
    address,
    x: position.x,
    y: position.y,
    scores,
    savedAt: new Date().toISOString(),
  };
}

function getActiveLocationRows() {
  ensureLocationInputRows();
  return locationInputRows.filter((row) => row.storeId || row.name?.trim() || row.address?.trim());
}

function syncLocationStateFromRows(options = {}) {
  const { persist = true } = options;
  const previousLocations = locationState.locations;
  const nextLocations = getActiveLocationRows().map((row, index) => buildLocationFromRow(row, index));
  const changed =
    nextLocations.length !== previousLocations.length ||
    nextLocations.some((location, index) => {
      const previous = previousLocations[index];
      return (
        !previous ||
        previous.id !== location.id ||
        previous.storeId !== location.storeId ||
        previous.name !== location.name ||
        previous.address !== location.address ||
        previous.x !== location.x ||
        previous.y !== location.y
      );
    });
  locationState.locations = nextLocations;
  locationInterferenceRows = locationInterferenceRows.filter((row) =>
    locationState.locations.some((location) => location.id === row.locationId),
  );
  if (persist && changed) saveLocationState();
  return changed;
}

function renderLocationAnalysis() {
  syncLocationStateFromRows();
  renderLocationInputRows();
  renderLocationTags();
  renderLocationMap();
  renderLocationRadar();
  renderLocationCards();
}

function addLocationAnalysis() {
  syncLocationStateFromRows();
  renderLocationAnalysis();
  flashButton(controls.locationAnalyze, "已分析");
}

function addLocationTag() {
  const tag = controls.locationTagInput?.value.trim();
  if (!tag) return;
  if (!locationState.tags.includes(tag)) {
    locationState.tags.push(tag);
    locationState.locations = locationState.locations.map((location, index) => ({
      ...location,
      scores: {
        ...location.scores,
        [tag]: scoreLocation(location.address, tag, index),
      },
    }));
    saveLocationState();
    renderLocationAnalysis();
  }
  controls.locationTagInput.value = "";
  flashButton(controls.locationTagAdd, "已添加");
}

function getLocationById(locationId) {
  return locationState.locations.find((location) => location.id === locationId) || null;
}

function syncLocationRowPosition(location) {
  const row = locationInputRows.find(
    (item) => item.address === location.address || item.name === location.name || item.id === `location-row-${location.id}`,
  );
  if (!row) return;
  row.x = location.x;
  row.y = location.y;
}

function startLocationPinDrag(event) {
  const pin = event.target.closest("[data-location-pin]");
  if (!pin) return;
  const map = pin.closest(".location-map-grid");
  if (!map) return;
  const location = getLocationById(pin.dataset.locationPin);
  if (!location) return;
  activeLocationDrag = {
    id: location.id,
    map,
    pin,
    coverage: map.querySelector(`[data-location-coverage="${location.id.replace(/"/g, '\\"')}"]`),
  };
  pin.classList.add("dragging");
  pin.setPointerCapture?.(event.pointerId);
  event.preventDefault();
}

function moveLocationPin(event) {
  if (!activeLocationDrag) return;
  const location = getLocationById(activeLocationDrag.id);
  if (!location) return;
  const bounds = activeLocationDrag.map.getBoundingClientRect();
  const visualX = clamp(((event.clientX - bounds.left) / bounds.width) * 100, 4, 96);
  const visualY = clamp(((event.clientY - bounds.top) / bounds.height) * 100, 6, 94);
  location.x = Number(clamp(getMapRawCoordinate(visualX), 4, 96).toFixed(1));
  location.y = Number(clamp(getMapRawCoordinate(visualY), 6, 94).toFixed(1));
  const pinnedX = getMapVisualCoordinate(location.x);
  const pinnedY = getMapVisualCoordinate(location.y);
  syncLocationRowPosition(location);
  activeLocationDrag.pin?.style.setProperty("--pin-x", `${pinnedX}%`);
  activeLocationDrag.pin?.style.setProperty("--pin-y", `${pinnedY}%`);
  activeLocationDrag.coverage?.style.setProperty("--pin-x", `${pinnedX}%`);
  activeLocationDrag.coverage?.style.setProperty("--pin-y", `${pinnedY}%`);
}

function stopLocationPinDrag() {
  if (!activeLocationDrag) return;
  activeLocationDrag.pin?.classList.remove("dragging");
  activeLocationDrag = null;
  saveLocationState();
  renderLocationMap();
}

function captureAppState() {
  return {
    dashboardTarget:
      controls.dashboardNavButtons.find((button) => button.classList.contains("active"))?.dataset.dashboardTarget || "business",
    selectedStoreId,
    assumptions: readAssumptions(),
    occupancyMode,
    cycle: readCycleState(),
    stores: getStores(),
    selectedCompareStoreIds: [...selectedCompareStoreIds],
    activeCompareStoreIds: [...activeCompareStoreIds],
    locationState: JSON.parse(JSON.stringify(locationState)),
    locationInputRows: JSON.parse(JSON.stringify(locationInputRows)),
  };
}

function pushUndoState() {
  if (isRestoringUndo || document.body.classList.contains("locked")) return;
  try {
    undoStack.push(captureAppState());
    if (undoStack.length > 30) undoStack.shift();
  } catch (error) {
    console.warn("Undo state could not be captured.", error);
  }
}

function undoLastAction() {
  const previous = undoStack.pop();
  if (!previous) {
    flashButton(controls.undoButton, "—", "danger", 600);
    return;
  }
  isRestoringUndo = true;
  try {
    selectedStoreId = previous.selectedStoreId || "";
    occupancyMode = previous.occupancyMode || "amount";
    selectedCompareStoreIds = previous.selectedCompareStoreIds || [];
    activeCompareStoreIds = previous.activeCompareStoreIds || [];
    setStores(previous.stores || []);
    applyAssumptions(previous.assumptions || DEFAULT_ASSUMPTIONS);
    applyCycleState(previous.cycle || null);
    locationState = normalizeLocationState(previous.locationState || {});
    locationInputRows = Array.isArray(previous.locationInputRows)
      ? previous.locationInputRows.map((row) => createLocationInputRow(row))
      : [];
    ensureLocationInputRows();
    saveLocationState();
    if (selectedStoreId) storageSet(SELECTED_STORE_KEY, selectedStoreId);
    else storageRemove(SELECTED_STORE_KEY);
    updateStoreSelectors();
    render();
    switchDashboardSection(previous.dashboardTarget || "business");
    flashButton(controls.undoButton, "✓", "saved", 700);
  } finally {
    isRestoringUndo = false;
  }
}

function renderCompareResults() {
  const stores = getActiveCompareStores();
  if (stores.length < 2) {
    outputs.comparePnlChart.classList.add("empty-state");
    outputs.compareCycleChart.classList.add("empty-state");
    outputs.abilityModel.classList.add("empty-state");
    outputs.comparePnlChart.textContent = "请选择多个门店后点击对比";
    outputs.compareCycleChart.textContent = "请选择多个门店后点击对比";
    outputs.abilityModel.textContent = "请选择多个门店后点击对比";
    return;
  }
  renderComparePnlChart(stores);
  renderCycleCompareChart(stores);
  renderAbilityModel(stores);
}

function handleCycleDrag(event) {
  if (!activeCycleDrag) return;
  const plot = activeCycleDrag.plot;
  if (activeCycleDrag.kind === "day") {
    setDaySalesValue(
      activeCycleDrag.index,
      salesFromPointer(event, activeCycleDrag.plotRect || plot, activeCycleDrag.maxValue),
    );
  }
  if (activeCycleDrag.kind === "week") {
    weekCoefficients[activeCycleDrag.index] = coefficientFromPointer(event, activeCycleDrag.plotRect || plot, 0.01, 5);
  }
  if (activeCycleDrag.kind === "month") {
    monthCoefficients[activeCycleDrag.index] = coefficientFromPointer(event, activeCycleDrag.plotRect || plot, 0, 5);
  }
  renderCycleSimulation();
}

function startCycleDrag(event) {
  const bar = event.target.closest(".cycle-bar");
  if (!bar || bar.classList.contains("locked")) return;
  const plot = bar.closest(".cycle-plot");
  activeCycleDrag = {
    kind: bar.dataset.cycleKind,
    index: Number(bar.dataset.index),
    plot,
    plotRect: plot.getBoundingClientRect(),
    maxValue: Number(plot.dataset.maxValue) || 1,
  };
  bar.setPointerCapture(event.pointerId);
  handleCycleDrag(event);
}

function stopCycleDrag() {
  activeCycleDrag = null;
}

function switchDashboardSection(target) {
  controls.dashboardNavButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.dashboardTarget === target);
  });
  controls.dashboardSections.forEach((section) => {
    const isActive = section.dataset.dashboardSection === target;
    section.hidden = !isActive;
    section.classList.toggle("active", isActive);
  });
}

function updateRangeLabels(assumptions) {
  Object.entries(rangeLabels).forEach(([key, label]) => {
    label.textContent = `${assumptions[key].toFixed(1)}%`;
  });
}

function updateRangeProgress(input) {
  if (!input || input.type !== "range") return;
  const min = Number(input.min) || 0;
  const max = Number(input.max) || 100;
  const value = clamp(Number(input.value) || 0, min, max);
  const progress = max === min ? 0 : ((value - min) / (max - min)) * 100;
  input.style.setProperty("--range-progress", `${progress}%`);
}

function updateAllRangeProgress(scope = document) {
  scope.querySelectorAll('input[type="range"]').forEach(updateRangeProgress);
}

function syncOccupancyControls(model = null) {
  controls.occupancyAmountControl.hidden = occupancyMode === "ratio";
  controls.occupancyRatioControl.hidden = occupancyMode === "amount";
  controls.rentModeToggle.textContent = occupancyMode === "amount" ? "切换租售比" : "切换金额";

  if (model && occupancyMode === "ratio") {
    inputs.occupancy.value = Math.round(model.occupancy);
  }
}

function renderAssumptionAmounts(model) {
  const denominator = Math.max(model.netRevenue, 1);
  outputs.investmentValue.textContent = `${(model.investment / 10000).toFixed(1)}万`;
  outputs.wagesCostValue.textContent = `${moneyText(model.wages)}/月`;
  outputs.occupancyCostValue.textContent = `${moneyText(model.occupancy)}/月`;
  outputs.utilitiesRateValue.textContent = formatRate(model.utilities / denominator);
  outputs.utilitiesCostValue.textContent = `${moneyText(model.utilities)}/月`;
  outputs.marketingRateValue.textContent = formatRate(model.marketing / denominator);
  outputs.marketingCostValue.textContent = `${moneyText(model.marketing)}/月`;
}

function renderKpis(model) {
  const grossMargin = model.grossSales ? model.storeProfit / model.grossSales : 0;
  const ebitdaNetMargin = model.netRevenue ? model.ebitda / model.netRevenue : 0;
  const payback = model.ebitda > 0 ? model.investment / model.ebitda : Infinity;

  outputs.grossSalesKpi.textContent = formatMoney(model.grossSales, true);
  outputs.salesFormula.textContent = `AT ${model.ticket.toFixed(2)} × ADT ${formatPlainMoney(model.dailyOrders)} × ${formatPlainMoney(model.operatingDays)} 天`;
  outputs.ebitdaKpi.textContent = formatMoney(model.ebitda, true);
  outputs.ebitdaKpi.className = model.ebitda >= 0 ? "positive-text" : "negative-text";
  outputs.ebitdaMarginKpi.innerHTML = `<span>${formatRate(ebitdaNetMargin)}</span> of Net Revenue`;
  outputs.storeProfitKpi.textContent = formatMoney(model.storeProfit, true);
  outputs.storeProfitKpi.className = model.storeProfit >= 0 ? "positive-text" : "negative-text";
  outputs.storeMarginKpi.innerHTML = `<span>${formatRate(grossMargin)}</span> of Gross Sales`;
  outputs.paybackKpi.textContent = Number.isFinite(payback) ? `${payback.toFixed(1)} 月` : "未回正";
  outputs.paybackNote.textContent = model.ebitda > 0 ? "以 EBITA 估算" : "EBITA 尚未转正";

  outputs.profitHealthBadge.classList.remove("warning", "danger");
  if (grossMargin < 0) {
    outputs.profitHealthBadge.textContent = "亏损";
    outputs.profitHealthBadge.classList.add("danger");
  } else if (grossMargin < 0.08) {
    outputs.profitHealthBadge.textContent = "偏薄";
    outputs.profitHealthBadge.classList.add("warning");
  } else {
    outputs.profitHealthBadge.textContent = "健康";
  }
}

function renderWaterfall(model) {
  const changes = [
    { label: "月营收", value: model.grossSales, kind: "total" },
    { label: "税", value: -model.tax, kind: "change" },
    { label: "净收入", value: model.netRevenue, kind: "subtotal" },
    { label: "物料", value: -model.cogs, kind: "change" },
    { label: "租赁", value: -model.occupancy, kind: "change" },
    { label: "人力", value: -model.wages, kind: "change" },
    { label: "外卖费", value: -model.deliveryFee, kind: "change" },
    { label: "运营", value: -(model.utilities + model.opex + model.marketing), kind: "change" },
    { label: "总部", value: -model.headOffice, kind: "change" },
    { label: "折旧", value: -model.depreciation, kind: "change" },
    { label: "利润", value: model.storeProfit, kind: "total" },
  ];
  let running = 0;
  const items = changes.map((item) => {
    if (item.kind === "total") {
      running = item.value;
      return { ...item, start: 0, end: item.value };
    }
    if (item.kind === "subtotal") {
      return { ...item, start: 0, end: item.value };
    }
    const start = running;
    running += item.value;
    return { ...item, start, end: running };
  });

  const max = Math.max(...items.map((item) => Math.max(item.start, item.end)), model.grossSales, 1);
  const min = Math.min(...items.map((item) => Math.min(item.start, item.end)), 0);
  const range = Math.max(max - min, 1);
  const trackHeight = 198;

  outputs.waterfallChart.innerHTML = items
    .map((item, index) => {
      const low = Math.min(item.start, item.end);
      const high = Math.max(item.start, item.end);
      const barBottom = ((low - min) / range) * trackHeight;
      const barHeight = Math.max(((high - low) / range) * trackHeight, 3);
      const connectorBottom = ((item.end - min) / range) * trackHeight;
      const type =
        item.kind === "subtotal"
          ? "subtotal"
          : item.value < 0
            ? "negative"
            : "positive";
      const ratio = model.grossSales ? item.value / model.grossSales : 0;
      const valueLabel = item.kind === "change" ? formatSignedRate(ratio) : formatRate(ratio);
      return `
        <div class="waterfall-item ${item.kind}">
          <div class="bar-track">
            <span class="bar-value" style="--bar-bottom: ${barBottom}px; --bar-height: ${barHeight}px">${valueLabel}</span>
            <div class="bar ${type}" style="--bar-bottom: ${barBottom}px; --bar-height: ${barHeight}px"></div>
            ${index < items.length - 1 ? `<span class="connector-line" style="--connector-bottom: ${connectorBottom}px"></span>` : ""}
          </div>
          <div class="waterfall-label">
            <span>${item.label}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderPnl(model) {
  const rows = [
    { label: "月营业额 Gross Sales", rate: model.grossSales / model.grossSales, amount: model.grossSales, subtle: true },
    { label: "税 Tax", rate: model.tax / model.grossSales, amount: model.tax },
    { label: "净收入 Net Revenue", rate: model.netRevenue / model.grossSales, amount: model.netRevenue, subtle: true },
    { spacer: true },
    { label: "物料成本 Total COGS", rate: model.cogs / model.grossSales, amount: model.cogs },
    { label: "租赁成本 Total Occupancy", rate: model.occupancy / model.grossSales, amount: model.occupancy },
    { label: "人力成本 Total Wages", rate: model.wages / model.grossSales, amount: model.wages },
    { label: "水电费", rate: model.utilities / model.grossSales, amount: model.utilities },
    { label: "其他运营费用 Other Operating", rate: model.opex / model.grossSales, amount: model.opex },
    { label: "外卖服务费", rate: model.deliveryFee / model.grossSales, amount: model.deliveryFee },
    { label: "市场费用 Marketing", rate: model.marketing / model.grossSales, amount: model.marketing },
    { label: "总部管理费 Head Office Overhead", rate: model.headOffice / model.grossSales, amount: model.headOffice },
    { label: "摊销折旧 Store Depreciation", rate: model.depreciation / model.grossSales, amount: model.depreciation },
    { label: "Store Profit Contribution", rate: model.storeProfit / model.grossSales, amount: model.storeProfit, highlight: true },
    { label: "EBITA（Gross Sales）", rate: model.ebitda / model.grossSales, amount: model.ebitda },
    { label: "EBITA（Net Revenue）", rate: model.ebitda / model.netRevenue, amount: model.ebitda, highlight: true },
  ];

  outputs.pnlRows.innerHTML = rows
    .map((row) => {
      if (row.spacer) return `<tr class="spacer"><td colspan="3"></td></tr>`;
      const classes = [row.highlight ? "highlight" : "", row.subtle ? "subtle" : ""]
        .filter(Boolean)
        .join(" ");
      const amountClass = row.amount < 0 ? "negative-text" : "";
      return `
        <tr class="${classes}">
          <td>${row.label}</td>
          <td>${row.rate === null ? "" : formatRate(row.rate)}</td>
          <td class="${amountClass}">${formatPlainMoney(row.amount)}</td>
        </tr>
      `;
    })
    .join("");
}

function simulateWith(baseAssumptions, change) {
  const changed = { ...baseAssumptions, ...change(baseAssumptions) };
  return calculate(changed).storeProfit - calculate(baseAssumptions).storeProfit;
}

function renderSensitivity(model, assumptions) {
  const occupancyStep =
    assumptions.occupancyMode === "ratio"
      ? {
          label: "租售比 -1pct",
          delta: simulateWith(assumptions, (base) => ({
            occupancyRatio: Math.max(0, base.occupancyRatio - 1),
          })),
        }
      : {
          label: "租赁成本 -¥1,000",
          delta: simulateWith(assumptions, (base) => ({
            occupancy: Math.max(0, base.occupancy - 1000),
          })),
        };
  const levers = [
    { label: "客单价 +¥1", delta: simulateWith(assumptions, (base) => ({ ticket: base.ticket + 1 })) },
    { label: "日均客单 +20", delta: simulateWith(assumptions, (base) => ({ dailyOrders: base.dailyOrders + 20 })) },
    { label: "税率 -1pct", delta: simulateWith(assumptions, (base) => ({ taxRate: Math.max(0, base.taxRate - 1) })) },
    { label: "物料成本率 -1pct", delta: simulateWith(assumptions, (base) => ({ cogsRate: Math.max(0, base.cogsRate - 1) })) },
    { label: "人力成本率 -1pct", delta: simulateWith(assumptions, (base) => ({ wagesRate: Math.max(0, base.wagesRate - 1) })) },
    occupancyStep,
    { label: "外卖服务费率 -1pct", delta: simulateWith(assumptions, (base) => ({ deliveryFeeRate: Math.max(0, base.deliveryFeeRate - 1) })) },
    { label: "外卖占比 -5pct", delta: simulateWith(assumptions, (base) => ({ deliveryShare: Math.max(0, base.deliveryShare - 5) })) },
    { label: "其他运营费用率 -1pct", delta: simulateWith(assumptions, (base) => ({ opexRate: Math.max(0, base.opexRate - 1) })) },
  ]
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
    .slice(0, 5);

  const max = Math.max(...levers.map((item) => Math.abs(item.delta)), 1);
  outputs.sensitivityList.innerHTML = levers
    .map((lever, index) => {
      const fill = Math.max((Math.abs(lever.delta) / max) * 100, 2);
      const impactRate = model.grossSales ? lever.delta / model.grossSales : 0;
      return `
        <div class="lever-row">
          <div class="lever-main">
            <span>${index + 1}. ${lever.label}</span>
            <strong>${formatSignedMoney(lever.delta)} / ${formatSignedRate(impactRate)}</strong>
          </div>
          <div class="lever-track">
            <div class="lever-fill" style="--fill: ${fill}%"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function scenarioModel(assumptions, ticket, dailyOrders) {
  return calculate({ ...assumptions, ticket, dailyOrders });
}

function getChartRanges(assumptions) {
  const orderMin = Math.max(40, Math.floor((assumptions.dailyOrders * 0.65) / 10) * 10);
  const orderMax = Math.max(orderMin + 80, Math.ceil((assumptions.dailyOrders * 1.35) / 10) * 10);
  const ticketMin = Math.max(8, Math.floor(assumptions.ticket * 0.65));
  const ticketMax = Math.max(ticketMin + 18, Math.ceil(assumptions.ticket * 1.35));
  return { orderMin, orderMax, ticketMin, ticketMax };
}

function mixColor(start, end, amount) {
  const parse = (hex) => hex.match(/[0-9a-f]{2}/gi).map((value) => parseInt(value, 16));
  const [sr, sg, sb] = parse(start);
  const [er, eg, eb] = parse(end);
  const rgb = [sr + (er - sr) * amount, sg + (eg - sg) * amount, sb + (eb - sb) * amount].map(Math.round);
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function getPerformanceMetrics(model) {
  const investment = Math.max(model.investment, 1);
  const operationMonths = Math.max(model.operationMonths || 60, 1);
  const payback = model.ebitda > 0 ? model.investment / model.ebitda : Infinity;
  const horizonReturn = model.ebitda * operationMonths;
  const roiMultiple = horizonReturn / investment;
  const annualReturn = roiMultiple > 0 ? Math.pow(roiMultiple, 12 / operationMonths) - 1 : -1;
  return {
    storeProfit: model.grossSales ? model.storeProfit / model.grossSales : 0,
    payback,
    roiMultiple,
    annualReturn,
  };
}

function formatMetricValue(key, value) {
  if (key === "storeProfit") return formatRate(value);
  if (key === "payback") return Number.isFinite(value) ? `${value.toFixed(1)}月` : "未回正";
  if (key === "roiMultiple") return Number.isFinite(value) ? `${value.toFixed(2)}倍` : "-";
  if (key === "annualReturn") return formatRate(value);
  return String(value);
}

function returnMultipleColor(value) {
  const red = "#b64a3b";
  const brick = "#8d3f28";
  const middle = "#c9af7c";
  const good = "#81501f";
  const best = "#351803";
  if (!Number.isFinite(value) || value < 1) return red;
  if (value >= 3) return best;
  if (value >= 2) return good;
  if (value >= 1.5) return middle;
  return brick;
}

function metricColor(key, value, cells, metrics = {}) {
  const red = "#b64a3b";
  const brick = "#8d3f28";
  const middle = "#c9af7c";
  const good = "#81501f";
  const best = "#351803";
  if (key === "payback") {
    if (!Number.isFinite(value)) return red;
    if (value <= 16) return best;
    if (value <= 24) return good;
    if (value <= 36) return middle;
    return brick;
  }
  if (key === "storeProfit") {
    if (value < 0) return red;
    if (value >= 0.2) return best;
    if (value >= 0.15) return good;
    if (value >= 0.1) return middle;
    return brick;
  }
  if (key === "roiMultiple") return returnMultipleColor(value);
  if (key === "annualReturn") return returnMultipleColor(metrics.roiMultiple);
  return middle;
}

function metricTone(key, value) {
  if (key === "payback") return Number.isFinite(value) && value <= 36 ? "good" : "bad";
  if (key === "roiMultiple") return value >= 1 ? "good" : "bad";
  if (key === "annualReturn") return value >= 0 ? "good" : "bad";
  return value >= 0 ? "good" : "bad";
}

function renderHeatmap(assumptions) {
  const { orderMin, orderMax, ticketMin, ticketMax } = getChartRanges(assumptions);
  const orderValues = Array.from({ length: 11 }, (_, index) => Math.round(orderMin + ((orderMax - orderMin) * index) / 10));
  const ticketValues = Array.from({ length: 9 }, (_, index) => Math.round(ticketMax - ((ticketMax - ticketMin) * index) / 8));
  const cells = [];
  ticketValues.forEach((ticket) => {
    orderValues.forEach((orders) => {
      const model = scenarioModel(assumptions, ticket, orders);
      cells.push({
        ticket,
        orders,
        grossSales: model.grossSales,
        metrics: getPerformanceMetrics(model),
      });
    });
  });

  outputs.heatmapChart.style.setProperty("--cols", orderValues.length);
  outputs.heatmapChart.innerHTML = `
    <div class="heatmap-corner"></div>
    ${orderValues.map((orders) => `<div class="heatmap-axis x">${formatPlainMoney(orders)}</div>`).join("")}
    ${ticketValues
      .map((ticket) => {
        const rowCells = orderValues
          .map((orders) => cells.find((cell) => cell.ticket === ticket && cell.orders === orders))
          .map(
            (cell) => {
              const value = cell.metrics[heatmapMetric];
              return `
              <button
                class="heatmap-cell ${metricTone(heatmapMetric, value)}"
                type="button"
                style="--cell-color: ${metricColor(heatmapMetric, value, cells, cell.metrics)}"
                data-ticket="${cell.ticket}"
                data-orders="${cell.orders}"
                data-profit="${cell.metrics.storeProfit}"
                data-payback="${cell.metrics.payback}"
                data-roi-multiple="${cell.metrics.roiMultiple}"
                data-annual-return="${cell.metrics.annualReturn}"
                data-sales="${Math.round(cell.grossSales)}"
                aria-label="客单价 ${cell.ticket}，订单 ${cell.orders}，${formatMetricValue(heatmapMetric, value)}"
              >
                ${formatMetricValue(heatmapMetric, value)}
              </button>
            `;
            },
          )
          .join("");
        return `<div class="heatmap-axis y">¥${ticket}</div>${rowCells}`;
      })
      .join("")}
  `;
}

function showHeatmapTooltip(cell, event) {
  outputs.heatmapTooltip.hidden = false;
  const storeProfit = Number(cell.dataset.profit);
  const payback = Number(cell.dataset.payback);
  const roiMultiple = Number(cell.dataset.roiMultiple);
  const annualReturn = Number(cell.dataset.annualReturn);
  outputs.heatmapTooltip.innerHTML = `
    <strong>月营业额 ${moneyText(Number(cell.dataset.sales))}</strong>
    <span>ADT ${cell.dataset.orders} / AT ¥${cell.dataset.ticket}</span>
    <span>门店利润率 ${formatMetricValue("storeProfit", storeProfit)}</span>
    <span>回本周期 ${formatMetricValue("payback", payback)}</span>
    <span>回报倍数 ${formatMetricValue("roiMultiple", roiMultiple)}</span>
    <span>年化收益率 ${formatMetricValue("annualReturn", annualReturn)}</span>
  `;
  const shell = outputs.heatmapChart.getBoundingClientRect();
  outputs.heatmapTooltip.style.left = `${event.clientX - shell.left + 14}px`;
  outputs.heatmapTooltip.style.top = `${event.clientY - shell.top + 14}px`;
}

function openLeverModal() {
  controls.leverModal.hidden = false;
  controls.leverModal.style.position = "fixed";
  controls.leverModal.style.inset = "0";
  controls.leverModal.style.zIndex = "1000";
  controls.leverModal.style.display = "grid";
  controls.leverModal.style.placeItems = "center";
  controls.leverModal.style.padding = "24px";
  controls.leverModal.style.background = "rgba(23, 23, 23, 0.28)";
}

function closeLeverModal() {
  controls.leverModal.hidden = true;
  controls.leverModal.removeAttribute("style");
}

function openCycleSettingsModal() {
  controls.cycleSettingsModal.hidden = false;
}

function closeCycleSettingsModal() {
  controls.cycleSettingsModal.hidden = true;
}

function render() {
  const assumptions = readAssumptions();
  const model = calculate(assumptions);
  updateRangeLabels(assumptions);
  syncOccupancyControls(model);
  renderAssumptionAmounts(model);
  controls.heatmapMetricButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.heatmapMetric === heatmapMetric);
  });
  renderKpis(model);
  renderWaterfall(model);
  renderPnl(model);
  renderSensitivity(model, assumptions);
  renderHeatmap(assumptions);
  renderCycleSimulation();
  renderCompareResults();
  renderLocationAnalysis();
  updateAllRangeProgress();
}

form.addEventListener("input", render);

document.addEventListener("pointerdown", (event) => {
  const target = event.target.closest("button, input, select, textarea");
  if (!target || target.closest("#loginScreen")) return;
  if (target === controls.undoButton || target === controls.logoutButton) return;
  pushUndoState();
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button || button.disabled) return;
  if (button.closest(".app-sidebar")) return;
  button.classList.remove("button-clicked");
  void button.offsetWidth;
  button.classList.add("button-clicked");
  window.setTimeout(() => button.classList.remove("button-clicked"), 420);
});

controls.dashboardNavButtons.forEach((button) => {
  button.addEventListener("click", () => {
    switchDashboardSection(button.dataset.dashboardTarget);
  });
});

controls.logoutButton?.addEventListener("click", lockDashboard);
controls.undoButton?.addEventListener("click", undoLastAction);

controls.storeSelect.addEventListener("change", () => {
  selectStore(controls.storeSelect.value);
});

controls.cycleStoreSelect.addEventListener("change", () => {
  selectStore(controls.cycleStoreSelect.value);
});

controls.locationRowAdd?.addEventListener("click", () => {
  locationInputRows.push(createLocationInputRow({ name: `候选区位 ${locationInputRows.length + 1}` }));
  renderLocationAnalysis();
});
controls.locationAnalyze?.addEventListener("click", addLocationAnalysis);
controls.locationTagAdd?.addEventListener("click", addLocationTag);
controls.locationTagInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addLocationTag();
  }
});
controls.locationMapZoomOut?.addEventListener("click", () => {
  locationMapZoom = clamp(locationMapZoom - 0.2, 0.75, 2.6);
  renderLocationMap();
});
controls.locationMapZoomIn?.addEventListener("click", () => {
  locationMapZoom = clamp(locationMapZoom + 0.2, 0.75, 2.6);
  renderLocationMap();
});
controls.locationCoverageOpen?.addEventListener("click", () => {
  controls.locationCoverageRadius.value = String(locationState.coverageRadius || 2);
  controls.locationCoverageModal.hidden = false;
});
controls.locationCoverageClose?.addEventListener("click", () => {
  controls.locationCoverageModal.hidden = true;
});
controls.locationCoverageCancel?.addEventListener("click", () => {
  controls.locationCoverageModal.hidden = true;
});
controls.locationCoverageConfirm?.addEventListener("click", () => {
  locationState.coverageRadius = Number(controls.locationCoverageRadius.value) || 2;
  locationState.coverageVisible = true;
  saveLocationState();
  controls.locationCoverageModal.hidden = true;
  renderLocationMap();
  flashButton(controls.locationCoverageOpen, "已显示");
});
controls.locationInterferenceOpen?.addEventListener("click", openLocationInterferenceModal);
controls.locationInterferenceClose?.addEventListener("click", closeLocationInterferenceModal);
controls.locationInterferenceCancel?.addEventListener("click", closeLocationInterferenceModal);
outputs.locationInterferenceBody?.addEventListener("change", (event) => {
  const locationId = event.target.dataset.locationId;
  if (!locationId) return;
  const row = getInterferenceRow({ id: locationId, name: "" });
  if (event.target.matches(".interference-store-select")) {
    row.storeId = event.target.value;
    const store = getStoreById(row.storeId);
    if (store) {
      const model = calculate(store.assumptions);
      row.revenue = model.grossSales;
      row.ebitda = model.ebitda;
      row.storeProfit = model.storeProfit;
      row.payback = model.ebitda > 0 ? model.investment / model.ebitda : 0;
    }
    renderLocationInterference();
    return;
  }
  if (event.target.matches(".interference-number-input")) {
    const key = event.target.dataset.interferenceField;
    if (key) row[key] = Math.max(Number(event.target.value) || 0, 0);
    renderLocationInterference();
    return;
  }
  if (event.target.matches(".interference-ratio-number-input")) {
    row.interferenceRatio = event.target.value === "" ? null : clamp((Number(event.target.value) || 0) / 100, 0, 1);
    renderLocationInterference();
  }
});
outputs.locationInterferenceBody?.addEventListener("input", (event) => {
  if (!event.target.matches(".interference-ratio-number-input")) return;
  const row = getInterferenceRow({ id: event.target.dataset.locationId, name: "" });
  row.interferenceRatio = event.target.value === "" ? null : clamp((Number(event.target.value) || 0) / 100, 0, 1);
});
outputs.locationMap?.addEventListener("pointerdown", startLocationPinDrag);
window.addEventListener("pointermove", moveLocationPin);
window.addEventListener("pointerup", stopLocationPinDrag);
window.addEventListener("pointercancel", stopLocationPinDrag);
outputs.locationInputRows?.addEventListener("change", (event) => {
  const rowElement = event.target.closest("[data-location-row-id]");
  if (!rowElement) return;
  const rowId = rowElement.dataset.locationRowId;
  if (event.target.matches(".location-store-select")) {
    applyStoreToLocationRow(rowId, event.target.value);
    syncLocationStateFromRows();
    renderLocationAnalysis();
  }
});
outputs.locationInputRows?.addEventListener("click", (event) => {
  const addressButton = event.target.closest("[data-location-address-row]");
  if (addressButton) {
    openLocationAddressModal(addressButton.dataset.locationAddressRow);
    return;
  }
  const deleteButton = event.target.closest("[data-location-row-delete]");
  if (!deleteButton || deleteButton.disabled) return;
  locationInputRows = locationInputRows.filter((row) => row.id !== deleteButton.dataset.locationRowDelete);
  ensureLocationInputRows();
  syncLocationStateFromRows();
  renderLocationAnalysis();
});
controls.locationAddressSearch?.addEventListener("input", updateAddressPreview);
controls.locationAddressClose?.addEventListener("click", closeLocationAddressModal);
controls.locationAddressCancel?.addEventListener("click", closeLocationAddressModal);
controls.locationAddressConfirm?.addEventListener("click", confirmLocationAddress);
controls.locationAddressSearch?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    confirmLocationAddress();
  }
});
outputs.locationTagList?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-location-tag-delete]");
  if (!button || button.disabled) return;
  const index = Number(button.dataset.locationTagDelete);
  if (locationState.tags.length <= 3) return;
  const [removedTag] = locationState.tags.slice(index, index + 1);
  locationState.tags.splice(index, 1);
  locationState.locations = locationState.locations.map((location) => {
    const nextScores = { ...location.scores };
    delete nextScores[removedTag];
    return { ...location, scores: nextScores };
  });
  saveLocationState();
  renderLocationAnalysis();
});
outputs.locationCards?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-location-remove]");
  if (!button) return;
  const removed = locationState.locations.find((location) => location.id === button.dataset.locationRemove);
  locationInputRows = locationInputRows.filter((row) => {
    const matchesId = row.id === `location-row-${button.dataset.locationRemove}`;
    const matchesStore = Boolean(removed?.storeId) && row.storeId === removed.storeId;
    const matchesAddress = Boolean(removed?.address) && row.address === removed.address;
    return !(matchesId || matchesStore || matchesAddress);
  });
  ensureLocationInputRows();
  syncLocationStateFromRows();
  renderLocationAnalysis();
});
outputs.locationRadar?.addEventListener("input", (event) => {
  if (!event.target.matches(".location-score-input")) return;
  const locationId = event.target.dataset.locationId;
  const tag = event.target.dataset.locationTag;
  const score = clamp(Number(event.target.value) || 0, 0, 5);
  updateRangeProgress(event.target);
  const valueOutput = event.target.closest(".ability-row")?.querySelector("strong");
  if (valueOutput) valueOutput.textContent = score.toFixed(1);
  const location = locationState.locations.find((item) => item.id === locationId);
  if (!location) return;
  location.scores = { ...location.scores, [tag]: score };
  saveLocationState();
});
outputs.locationRadar?.addEventListener("change", (event) => {
  if (!event.target.matches(".location-score-input")) return;
  renderLocationRadar();
  renderLocationCards();
});

controls.assumptionSave.addEventListener("click", () => {
  if (selectedStoreId) {
    saveAssumptions(getStoreById(selectedStoreId)?.name);
  } else {
    openStoreSaveModal("assumptions");
  }
});
controls.cycleSave.addEventListener("click", () => {
  if (selectedStoreId) {
    saveCycleData(getStoreById(selectedStoreId)?.name);
  } else {
    openStoreSaveModal("cycle");
  }
});
controls.storeSaveClose.addEventListener("click", closeStoreSaveModal);
controls.storeSaveCancel.addEventListener("click", closeStoreSaveModal);
controls.storeSaveConfirm.addEventListener("click", confirmStoreSave);
controls.storeDeleteClose.addEventListener("click", closeDeleteStoreModal);
controls.storeDeleteCancel.addEventListener("click", closeDeleteStoreModal);
controls.storeDeleteConfirm.addEventListener("click", confirmDeleteStore);
controls.storeSaveName.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    confirmStoreSave();
  }
});

controls.formulaToggle.addEventListener("click", () => {
  const isOpen = controls.formulaPanel.hidden;
  controls.formulaPanel.hidden = !isOpen;
  controls.formulaToggle.setAttribute("aria-expanded", String(isOpen));
});

controls.rentModeToggle.addEventListener("click", () => {
  const assumptions = readAssumptions();
  const model = calculate(assumptions);
  if (occupancyMode === "amount") {
    inputs.occupancyRatio.value = model.grossSales ? ((model.occupancy / model.grossSales) * 100).toFixed(1) : "0";
    occupancyMode = "ratio";
  } else {
    inputs.occupancy.value = Math.round(model.occupancy);
    occupancyMode = "amount";
  }
  render();
});

controls.leverModalOpen.addEventListener("click", () => {
  openLeverModal();
});

controls.leverModalClose.addEventListener("click", () => {
  closeLeverModal();
});

outputs.heatmapChart.addEventListener("mousemove", (event) => {
  const cell = event.target.closest(".heatmap-cell");
  if (!cell) return;
  showHeatmapTooltip(cell, event);
});

outputs.heatmapChart.addEventListener("mouseleave", () => {
  outputs.heatmapTooltip.hidden = true;
});

controls.heatmapMetricButtons.forEach((button) => {
  button.addEventListener("click", () => {
    heatmapMetric = button.dataset.heatmapMetric;
    render();
  });
});

controls.cycleSettingsOpen.addEventListener("click", openCycleSettingsModal);
controls.cycleSettingsClose.addEventListener("click", closeCycleSettingsModal);
controls.cycleSettingsDone.addEventListener("click", closeCycleSettingsModal);
controls.cycleOpenTime.addEventListener("change", renderCycleSimulation);
controls.cycleCloseTime.addEventListener("change", renderCycleSimulation);
controls.cycleSlotHours.addEventListener("input", renderCycleSimulation);
controls.dayAutoAlign.addEventListener("click", autoAlignDayCycle);
controls.weekAutoAlign.addEventListener("click", autoAlignWeekCycle);
controls.monthAutoAlign.addEventListener("click", autoAlignMonthCycle);

outputs.compareStoreList.addEventListener("change", (event) => {
  if (!event.target.matches('input[type="checkbox"]')) return;
  const storeId = event.target.value;
  if (event.target.checked) {
    selectedCompareStoreIds = [...new Set([...selectedCompareStoreIds, storeId])];
  } else {
    selectedCompareStoreIds = selectedCompareStoreIds.filter((id) => id !== storeId);
    activeCompareStoreIds = activeCompareStoreIds.filter((id) => id !== storeId);
  }
  renderCompareStoreList();
  renderCompareResults();
});

outputs.compareStoreList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-store-id]");
  if (!deleteButton) return;
  openDeleteStoreModal(deleteButton.dataset.deleteStoreId);
});

loginControls.form?.addEventListener("submit", (event) => {
  event.preventDefault();
  const password = normalizeLoginPassword(loginControls.password?.value);
  const nextAccount = password === PRIVATE_LOGIN_PASSWORD ? "private" : password === LOGIN_PASSWORD ? "public" : "";
  if (nextAccount) {
    activeAccount = nextAccount;
    memoryStores = [];
    if (loginControls.error) loginControls.error.hidden = true;
    unlockDashboard();
    try {
      sessionStorage.setItem(AUTH_STORAGE_KEY, "true");
      sessionStorage.setItem(AUTH_ACCOUNT_KEY, activeAccount);
    } catch (error) {
      console.warn("Session storage write failed.", error);
    }
    loadSavedAssumptions();
    render();
    return;
  }
  if (loginControls.error) loginControls.error.hidden = false;
  loginControls.password.select();
});

outputs.abilityModel.addEventListener("input", (event) => {
  if (!event.target.matches(".ability-score-input")) return;
  const storeId = event.target.dataset.storeId;
  const index = Number(event.target.dataset.index);
  const score = clamp(Number(event.target.value) || 0, 0, 5);
  updateRangeProgress(event.target);
  const valueOutput = event.target.closest(".ability-row")?.querySelector("strong");
  if (valueOutput) valueOutput.textContent = score.toFixed(1);
  updateStoreAbility(storeId, (ability) => {
    if (ability[index]) ability[index].score = score;
    return ability;
  }, false);
});

outputs.abilityModel.addEventListener("change", (event) => {
  if (event.target.matches(".ability-score-input")) {
    const storeId = event.target.dataset.storeId;
    const index = Number(event.target.dataset.index);
    const score = clamp(Number(event.target.value) || 0, 0, 5);
    updateStoreAbility(storeId, (ability) => {
      if (ability[index]) ability[index].score = score;
      return ability;
    });
    return;
  }
  if (!event.target.matches(".ability-label-input")) return;
  const storeId = event.target.dataset.storeId;
  const index = Number(event.target.dataset.index);
  const label = event.target.value.trim() || `标签 ${index + 1}`;
  updateStoreAbility(storeId, (ability) => {
    if (ability[index]) ability[index].label = label;
    return ability;
  });
});

outputs.abilityModel.addEventListener("click", (event) => {
  const addButton = event.target.closest(".ability-add-tag");
  if (addButton) {
    updateStoreAbility(addButton.dataset.storeId, (ability) => [
      ...ability,
      { label: `新标签 ${ability.length + 1}`, score: 3 },
    ]);
    return;
  }
  const deleteButton = event.target.closest(".ability-delete-tag");
  if (!deleteButton || deleteButton.disabled) return;
  const storeId = deleteButton.dataset.storeId;
  const index = Number(deleteButton.dataset.index);
  updateStoreAbility(storeId, (ability) => {
    if (ability.length <= 3) return ability;
    return ability.filter((_, itemIndex) => itemIndex !== index);
  });
});

controls.compareRun.addEventListener("click", () => {
  activeCompareStoreIds = [...selectedCompareStoreIds];
  renderCompareStoreList();
  renderCompareResults();
});

controls.comparePnlModeToggle.addEventListener("click", () => {
  comparePnlMode = comparePnlMode === "amount" ? "ratio" : "amount";
  controls.comparePnlModeToggle.setAttribute("aria-pressed", String(comparePnlMode === "ratio"));
  controls.comparePnlModeToggle.textContent = comparePnlMode === "ratio" ? "金额" : "占比%";
  renderCompareResults();
});

controls.compareCycleButtons.forEach((button) => {
  button.addEventListener("click", () => {
    compareCycleMode = button.dataset.cycleCompareMode;
    controls.compareCycleButtons.forEach((item) => {
      item.classList.toggle("active", item === button);
    });
    renderCompareResults();
  });
});

[outputs.dayCycleChart, outputs.weekCycleChart, outputs.monthCycleChart].forEach((chart) => {
  chart.addEventListener("pointerdown", startCycleDrag);
});

window.addEventListener("pointermove", handleCycleDrag);
window.addEventListener("pointerup", stopCycleDrag);
window.addEventListener("pointercancel", stopCycleDrag);

initLogin();
loadSavedAssumptions();
render();
