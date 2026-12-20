const QUICK_LOOKUP_MODE = new URLSearchParams(window.location.search).get('quick') === '1';

const enDzEntries = [
    {
        root: "mother",
        also: "mom, mama",
        type: "noun",
        plural: "mothers",
        verbalForm: "mothered",
        comparative: "more motherly",
        equivalent: "ཨ་མ་",
        source: "English → Dzongkha (common terms)"
    },
    {
        root: "father",
        also: "dad",
        type: "noun",
        plural: "fathers",
        verbalForm: "fathered",
        comparative: "more fatherly",
        equivalent: "ཕ་",
        source: "English → Dzongkha (family terms)"
    },
    {
        root: "hand",
        also: "palm",
        type: "noun",
        plural: "hands",
        verbalForm: "handed",
        comparative: "more handy",
        equivalent: "ལག་པ",
        source: "English → Dzongkha (body parts)"
    }
];

const dzEnEntries = [
    {
        root: "ཨ་མ་",
        type: "noun",
        tenses: "",
        short: "",
        also: "mother",
        syn: "",
        app: "",
        hon: "",
        equivalentTerm: "mother",
        source: "Dzongkha → English (family terms)"
    },
    {
        root: "ཕ་",
        type: "noun",
        tenses: "",
        short: "",
        also: "father",
        syn: "",
        app: "",
        hon: "",
        equivalentTerm: "father",
        source: "Dzongkha → English (family terms)"
    },
    {
        root: "ལག་པ",
        type: "noun",
        tenses: "",
        short: "",
        also: "hand",
        syn: "palm",
        app: "",
        hon: "",
        equivalentTerm: "hand",
        source: "Dzongkha → English (body parts)"
    }
];

const dzDzEntries = [];
const tenseEntries = [];

const suggestions = document.getElementById('suggestions');
const resultElement = document.getElementById('result');
const inputElement = document.getElementById('searchBox');
const searchButton = document.getElementById('searchButton');
const clearSearchButton = document.getElementById('clearSearchButton');
const directionButtons = document.querySelectorAll('[data-direction]');
const loadStatus = document.getElementById('loadStatus');
const autoDetectCheckbox = document.getElementById('autoDetect');
const themeToggle = document.getElementById('themeToggle');
const loadJsonButton = document.getElementById('loadJsonButton');
const jsonFileInput = document.getElementById('jsonFileInput');
const wordOfDayEl = document.getElementById('wordOfDay');
const favoritesButton = document.getElementById('favoritesButton');
const favoritesPanel = document.getElementById('favoritesPanel');
const startLookupButton = document.getElementById('startLookupButton');
const welcomeThemeButton = document.getElementById('welcomeThemeButton');
const historyPanel = document.getElementById('historyPanel');
const notificationSummary = document.getElementById('notificationSummary');
const navLinks = document.querySelectorAll('.nav-link');
const screenPanels = document.querySelectorAll('[data-view-panel]');
const browseCards = document.querySelectorAll('[data-browse-direction]');
const browseTableTitle = document.getElementById('browseTableTitle');
const browseTableCount = document.getElementById('browseTableCount');
const browseTableWrap = document.getElementById('browseTableWrap');
const dictionaryCountEls = {
    dzEn: document.querySelectorAll('#homeDzEnCount, #lookupDzEnCount'),
    enDz: document.querySelectorAll('#homeEnDzCount, #lookupEnDzCount'),
    dzDz: document.querySelectorAll('#homeDzDzCount, #lookupDzDzCount'),
    browseDzEn: document.getElementById('browseDzEnCount'),
    browseEnDz: document.getElementById('browseEnDzCount'),
    browseDzDz: document.getElementById('browseDzDzCount'),
    browseTenses: document.getElementById('browseTensesCount')
};

function formatCount(count) {
    return count.toLocaleString();
}

function updateDictionaryCounts() {
    const dzEn = document.querySelectorAll('#homeDzEnCount, #splashDzEnCount');
    const enDz = document.querySelectorAll('#homeEnDzCount, #splashEnDzCount');
    const dzDz = document.querySelectorAll('#homeDzDzCount, #splashDzDzCount');
    const enEn = document.querySelectorAll('#homeEnEnCount, #splashEnEnCount');

    dzEn.forEach(el => el.textContent = formatCount(dzEnEntries.length));
    enDz.forEach(el => el.textContent = formatCount(enDzEntries.length));
    dzDz.forEach(el => el.textContent = formatCount(dzDzEntries.length));
    enEn.forEach(el => el.textContent = formatCount(ENGLISH_DEFINITION_ENTRY_COUNT));

    if (dictionaryCountEls.browseDzEn) dictionaryCountEls.browseDzEn.textContent = `${formatCount(dzEnEntries.length)} entries`;
    if (dictionaryCountEls.browseEnDz) dictionaryCountEls.browseEnDz.textContent = `${formatCount(enDzEntries.length)} entries`;
    if (dictionaryCountEls.browseDzDz) dictionaryCountEls.browseDzDz.textContent = `${formatCount(dzDzEntries.length)} entries`;
    if (dictionaryCountEls.browseTenses) dictionaryCountEls.browseTenses.textContent = `${formatCount(tenseEntries.length)} entries`;
}

function applyTheme(theme) {
    const themeLabel = themeToggle ? themeToggle.querySelector('[data-theme-label]') : null;
    if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
        if (themeToggle) {
            if (themeLabel) themeLabel.textContent = 'Light';
            themeToggle.setAttribute('aria-pressed', 'true');
        }
    } else {
        document.documentElement.removeAttribute('data-theme');
        if (themeToggle) {
            if (themeLabel) themeLabel.textContent = 'Dark';
            themeToggle.setAttribute('aria-pressed', 'false');
        }
    }
}

// initialize theme from localStorage
try {
    const saved = localStorage.getItem('dz_theme');
    if (saved === 'dark' || saved === 'light') applyTheme(saved);
} catch (e) {
    // ignore storage errors
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const next = isDark ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem('dz_theme', next); } catch (e) {}
    });
}

if (welcomeThemeButton && themeToggle) {
    welcomeThemeButton.addEventListener('click', () => themeToggle.click());
}

if (startLookupButton && inputElement) {
    startLookupButton.addEventListener('click', () => {
        switchView('search');
        window.setTimeout(() => inputElement.focus(), 420);
    });
}

if (wordOfDayEl && inputElement) {
    wordOfDayEl.addEventListener('click', (event) => {
        const alertButton = event.target.closest('[data-enable-daily-alerts]');
        if (alertButton) {
            enableDailyWordAlerts(alertButton);
            return;
        }
        const button = event.target.closest('[data-daily-word]');
        if (!button) return;
        switchView('search');
        inputElement.value = button.dataset.dailyWord || '';
        updateSuggestions();
        searchWord();
    });
}

navLinks.forEach((link) => {
    link.addEventListener('click', () => {
        switchView(link.dataset.view || 'home');
    });
});

function switchView(viewName) {
    const topBar = document.querySelector('.app-topbar');
    if (topBar) {
        topBar.style.display = 'flex';
    }

    screenPanels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.dataset.viewPanel === viewName);
    });
    navLinks.forEach((item) => {
        item.classList.toggle('active', item.dataset.view === viewName);
        if (item.dataset.view === viewName) {
            item.setAttribute('aria-current', 'page');
        } else {
            item.removeAttribute('aria-current');
        }
    });

    if (viewName === 'favorites') renderFavoritesPanel();
    if (viewName === 'history') renderHistoryPanel();
    if (viewName === 'notification') {
        markNotificationsAsRead();
        renderNotificationSection();
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

const LOCAL_EN_DZ_JSON = 'english_to_dzongkha.json';
const LOCAL_COLLECTED_TERMINOLOGY_JSON = 'collected_terminology.json';
const LOCAL_TERMINOLOGY_2026_JSON = 'terminology_2026.json';
const LOCAL_COUNTRIES_JSON = 'countries_capitals.json';
const LOCAL_DZ_EN_JSON = 'dzongkha_to_english.json';
const LOCAL_DZ_DZ_JSON = 'dzongkha_to_dzongkha.json';
const LOCAL_DZ_DZ_COLLOQUIAL_JSON = 'colloquial_terminology.json';
const LOCAL_TENSE_JSON = 'final_tense.json';
const LOCAL_PUBLIC_SERVICE_JSON = 'public_service.json';
const LOCAL_PLACE_NAMES_JSON = 'place_names.json';
const LOCAL_ADDITIONAL_TERMINOLOGY_JSON = 'additional_terminology.json';
const LOCAL_KANGDRANG_JSON = 'kangdrang.json';
const LOCAL_HONORIFIC_TERMS_JSON = 'honorific_terms.json';
const ENGLISH_DEFINITION_DIRECTORY = 'english_definitions';
const ENGLISH_DEFINITION_ENTRY_COUNT = 135969;
const SHARED_NOTIFICATIONS_JSON = 'notifications.json';
const WIKIPEDIA_API_URL = 'https://en.wikipedia.org/w/api.php';
const WIKIMEDIA_COMMONS_API_URL = 'https://commons.wikimedia.org/w/api.php';
const COUNTRY_FLAG_CDN_URL = 'https://flags.restcountries.com/v5/w640';
const COUNTRY_CODE_ALIASES = Object.freeze({
    'antigua and barbuda': 'AG',
    'bosnia herzegovina': 'BA',
    'bolivia': 'BO',
    'cote d ivoire': 'CI',
    'czech republic': 'CZ',
    'democratic republic of congo': 'CD',
    'east timor': 'TL',
    'federated states of micronesia': 'FM',
    'iran': 'IR',
    'laos': 'LA',
    'macedonia': 'MK',
    'moldova': 'MD',
    'north korea': 'KP',
    'republic of congo': 'CG',
    'russia': 'RU',
    'saint kitts nevis': 'KN',
    'saint lucia': 'LC',
    'saint vincent': 'VC',
    'sao tome and principe': 'ST',
    'south korea': 'KR',
    'swaziland': 'SZ',
    'syria': 'SY',
    'taiwan': 'TW',
    'tanzania': 'TZ',
    'trinidad and tobago': 'TT',
    'turkey': 'TR',
    'united states of america': 'US',
    'vatican city': 'VA',
    'venezuela': 'VE'
});
// Curated aliases improve ambiguous or irregular lookups. Other English → Dzongkha
// entries are looked up automatically, with confirmed nouns receiving priority.
const ENTRY_IMAGE_TOPICS = Object.freeze({
    dog: { title: 'Dog', label: 'Dog' },
    dogs: { title: 'Dog', label: 'Dog' },
    puppy: { title: 'Dog', label: 'Dog' },
    puppies: { title: 'Dog', label: 'Dog' },
    cat: { title: 'Cat', label: 'Cat' },
    cats: { title: 'Cat', label: 'Cat' },
    bird: { title: 'Bird', label: 'Bird' },
    birds: { title: 'Bird', label: 'Bird' },
    cow: { title: 'Cattle', label: 'Cow' },
    cows: { title: 'Cattle', label: 'Cow' },
    horse: { title: 'Horse', label: 'Horse' },
    horses: { title: 'Horse', label: 'Horse' },
    elephant: { title: 'Elephant', label: 'Elephant' },
    elephants: { title: 'Elephant', label: 'Elephant' },
    lion: { title: 'Lion', label: 'Lion' },
    lions: { title: 'Lion', label: 'Lion' },
    tiger: { title: 'Tiger', label: 'Tiger' },
    tigers: { title: 'Tiger', label: 'Tiger' },
    goat: { title: 'Goat', label: 'Goat' },
    goats: { title: 'Goat', label: 'Goat' },
    sheep: { title: 'Sheep', label: 'Sheep' },
    pig: { title: 'Pig', label: 'Pig' },
    pigs: { title: 'Pig', label: 'Pig' },
    rabbit: { title: 'Rabbit', label: 'Rabbit' },
    rabbits: { title: 'Rabbit', label: 'Rabbit' },
    fish: { title: 'Fish', label: 'Fish' },
    table: { title: 'Table (furniture)', label: 'Table' },
    tables: { title: 'Table (furniture)', label: 'Table' },
    doctor: { title: 'Physician', label: 'Doctor' },
    doctors: { title: 'Physician', label: 'Doctor' }
});
const ADDITIONAL_UPDATE_ID = 'additional-terminology-2026-08-19';
const DICTIONARY_CLEANUP_UPDATE_ID = 'collected-terminology-cleanup-2026-08-26';
const INTERFACE_UPDATE_ID = 'app-interface-update-2026-08-31';
const PUBLIC_SERVICE_UPDATE_COUNT = 6112;
const PUBLIC_SERVICE_UPDATE_DETAILS = [
    'Public services from 2018 through 2026',
    'Translation, coinage, editing, and verification',
    'Source: Tsheten Dorji, Public Service Focal Person',
    'Compiled by Jamyang Loday'
];
const NOTIFICATION_READ_IDS_KEY = 'dz_notification_read_ids';
const REMOVED_NOTIFICATION_IDS = new Set(['kangdrang-dictionary-update-2026-08-26']);
const DAILY_WORD_ALERTS_KEY = 'dz_daily_word_alerts_enabled';
const DAILY_WORD_LAST_ALERT_KEY = 'dz_daily_word_last_alert';
const ADDITIONAL_UPDATE_VIEWED_KEY = 'dz_additional_update_viewed';
const ADDITIONAL_UPDATE_COUNT = 3876;
const ADDITIONAL_UPDATE_CATEGORIES = [
    'Computer Terminology -Compiled by Kunzang Dorji (Gov Tech)',
    'Terminologies-Compiled by Kunzang Dorji (Gov Tech)',
    'Essential Items Terminology (Dorji Wangda)',
    'Animal Pictorial Terminology'
];

let direction = 'dz-en';
let currentEntries = dzEnEntries;

// Global indices for high-performance searching
let dzEnIndex = {};
let dzDzIndex = {};
let enDzIndex = {};
let countriesIndex = {};
let publicServiceIndex = {};
let placeNamesIndex = {};
let tenseIndex = {};
let countryEntries = [];
let publicServiceEntries = [];
let placeNamesEntries = [];
let isBulkLoadingDictionaries = false;
const entryImageCache = new Map();
let activeEntryImageRequest = 0;
const pronunciationCache = new Map();
let activePronunciationAudio = null;
let countryCodeIndex = null;
const englishDefinitionShards = new Map();
const englishDefinitionShardPromises = new Map();
let activeDictionarySearchRequest = 0;
let englishDefinitionPrefetchTimer = 0;
let dictionaryInitializationPromise = null;

function inferDirectionFromFileName(fileName) {
    const lower = fileName.toLowerCase();
    if (lower.includes('english_to_dzongkha') || lower.includes('en_dz') || lower.includes('english-to-dzongkha')) return 'en-dz';
    if (lower.includes('dzongkha_to_english') || lower.includes('dz_en') || lower.includes('dzongkha-to-english')) return 'dz-en';
    if (lower.includes('dzongkha_to_dzongkha') || lower.includes('dz_dz') || lower.includes('dzongkha-to-dzongkha')) return 'dz-dz';
    if (lower.includes('countries') || lower.includes('country') || lower.includes('capital')) return 'countries';
    if (lower.includes('places') || lower.includes('place') || lower.includes('dzongkhag') || lower.includes('gewog') || lower.includes('chiwog')) return 'place-names';
    if (lower.includes('public service') || lower.includes('public_service') || lower.includes('public-service')) return 'public-service';
    if (lower.includes('tense')) return 'tense';
    if (lower.includes('colloquial')) return 'dz-dz';
    return null;
}

function readJsonFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            try {
                resolve(JSON.parse(reader.result));
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file, 'utf-8');
    });
}

function normalizeJsonArray(data) {
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object') {
        const candidates = ['data', 'entries', 'records', 'items', 'words'];
        for (const key of candidates) {
            if (Array.isArray(data[key])) return data[key];
        }
        for (const value of Object.values(data)) {
            if (Array.isArray(value)) return value;
        }
    }
    return null;
}

function fetchLocalJsonWithXHR(path) {
    return new Promise((resolve) => {
        const request = new XMLHttpRequest();
        request.open('GET', path, true);
        request.timeout = 8000;
        request.overrideMimeType('application/json');
        request.onload = () => {
            if (request.status === 200 || request.status === 0) {
                try {
                    const data = JSON.parse(request.responseText);
                    const normalized = normalizeJsonArray(data);
                    if (normalized) {
                        resolve(normalized);
                        return;
                    }
                    console.warn(`Local JSON ${path} did not contain an array.`);
                } catch (error) {
                    console.warn(`Could not parse local JSON ${path}:`, error);
                }
            }
            resolve(null);
        };
        request.onerror = () => resolve(null);
        request.ontimeout = () => resolve(null);
        request.send();
    });
}

function fetchLocalObjectWithXHR(path) {
    return new Promise((resolve) => {
        const request = new XMLHttpRequest();
        request.open('GET', path, true);
        request.timeout = 8000;
        request.overrideMimeType('application/json');
        request.onload = () => {
            if (request.status === 200 || request.status === 0) {
                try {
                    const data = JSON.parse(request.responseText);
                    if (data && typeof data === 'object' && !Array.isArray(data)) {
                        resolve(data);
                        return;
                    }
                } catch (error) {
                    console.warn(`Could not parse local JSON object ${path}:`, error);
                }
            }
            resolve(null);
        };
        request.onerror = () => resolve(null);
        request.ontimeout = () => resolve(null);
        request.send();
    });
}

async function fetchLocalJson(path) {
    const candidates = [path];
    if (!path.startsWith('./') && !path.startsWith('/') && !path.match(/^https?:\/\//i)) {
        candidates.push(`./${path}`);
    }

    // Try XHR first because local file loading can be blocked for fetch in some browsers.
    for (const candidate of candidates) {
        const xhrData = await fetchLocalJsonWithXHR(candidate);
        if (xhrData) return xhrData;
    }

    for (const candidate of candidates) {
        try {
            const response = await fetch(candidate, { cache: 'no-store' });
            if (response.ok) {
                const data = await response.json();
                const normalized = normalizeJsonArray(data);
                if (normalized) return normalized;
                console.warn(`Local JSON ${candidate} did not contain an array.`);
            }
        } catch (error) {
            console.warn(`Could not load local JSON ${candidate} with fetch:`, error);
        }
    }

    return null;
}

function withTimeout(promise, timeoutMs, fallback = null) {
    let timeoutId;
    const timeout = new Promise((resolve) => {
        timeoutId = setTimeout(() => resolve(fallback), timeoutMs);
    });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timeoutId));
}

function getEnglishDefinitionLookupCandidates(query) {
    const word = normalizeEnglish(query);
    const candidates = [word];
    const addCandidate = (candidate) => {
        if (candidate && candidate.length > 1 && !candidates.includes(candidate)) candidates.push(candidate);
    };

    if (word.endsWith("'s") || word.endsWith('’s')) addCandidate(word.slice(0, -2));
    if (word.endsWith('ies') && word.length > 3) addCandidate(`${word.slice(0, -3)}y`);
    if (word.endsWith('ves') && word.length > 3) {
        addCandidate(`${word.slice(0, -3)}f`);
        addCandidate(`${word.slice(0, -3)}fe`);
    }
    if (word.endsWith('es') && word.length > 2) {
        addCandidate(word.slice(0, -2));
        addCandidate(word.slice(0, -1));
    } else if (word.endsWith('s') && word.length > 1) {
        addCandidate(word.slice(0, -1));
    }
    if (word.endsWith('ied') && word.length > 3) addCandidate(`${word.slice(0, -3)}y`);
    if (word.endsWith('ed') && word.length > 2) {
        addCandidate(word.slice(0, -2));
        addCandidate(word.slice(0, -1));
    }
    if (word.endsWith('ing') && word.length > 3) {
        const stem = word.slice(0, -3);
        addCandidate(stem);
        addCandidate(`${stem}e`);
        if (stem.length > 2 && stem.at(-1) === stem.at(-2)) addCandidate(stem.slice(0, -1));
    }

    return candidates;
}

function getEnglishDefinitionShardName(value) {
    const firstCharacter = normalizeEnglish(value).charAt(0);
    return /^[a-z]$/.test(firstCharacter) ? firstCharacter : '0';
}

async function loadEnglishDefinitionShard(shardName) {
    if (englishDefinitionShards.has(shardName)) return true;
    if (englishDefinitionShardPromises.has(shardName)) return englishDefinitionShardPromises.get(shardName);

    const path = `${ENGLISH_DEFINITION_DIRECTORY}/${shardName}.json`;
    const request = (async () => {
        let data = await fetchLocalObjectWithXHR(path);
        if (!data) {
            try {
                const response = await withTimeout(fetch(path, { cache: 'no-store' }), 10000, null);
                if (response?.ok) data = await response.json();
            } catch (error) {
                console.warn(`Could not load ${path}:`, error);
            }
        }

        if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
        englishDefinitionShards.set(shardName, data);
        return true;
    })().finally(() => englishDefinitionShardPromises.delete(shardName));

    englishDefinitionShardPromises.set(shardName, request);
    return request;
}

async function ensureEnglishDefinitionsForQuery(query) {
    const shardNames = [...new Set(getEnglishDefinitionLookupCandidates(query).map(getEnglishDefinitionShardName))];
    await Promise.all(shardNames.map(loadEnglishDefinitionShard));
}

function findEnglishDefinitionMatches(query) {
    for (const lookupKey of getEnglishDefinitionLookupCandidates(query)) {
        const shard = englishDefinitionShards.get(getEnglishDefinitionShardName(lookupKey));
        const matches = shard?.[lookupKey] || [];
        if (matches.length) return uniqueEntries(matches, 'enEn');
    }
    return [];
}

async function loadLocalDataset(path) {
    return withTimeout(fetchLocalJson(path), 10000, null);
}

async function initializeLocalDictionaries() {
    const statusEl = document.getElementById('loadStatus');

    const [enDzData, collectedData, terminology2026Data, countriesData, publicServiceData, placeNamesData, dzEnData, dzDzData, dzDzColloquialData, tenseData, additionalTerminologyData, kangdrangData, honorificTermsData] = await Promise.all([
        loadLocalDataset(LOCAL_EN_DZ_JSON),
        loadLocalDataset(LOCAL_COLLECTED_TERMINOLOGY_JSON),
        loadLocalDataset(LOCAL_TERMINOLOGY_2026_JSON),
        loadLocalDataset(LOCAL_COUNTRIES_JSON),
        loadLocalDataset(LOCAL_PUBLIC_SERVICE_JSON),
        loadLocalDataset(LOCAL_PLACE_NAMES_JSON),
        loadLocalDataset(LOCAL_DZ_EN_JSON),
        loadLocalDataset(LOCAL_DZ_DZ_JSON),
        loadLocalDataset(LOCAL_DZ_DZ_COLLOQUIAL_JSON),
        loadLocalDataset(LOCAL_TENSE_JSON),
        loadLocalDataset(LOCAL_ADDITIONAL_TERMINOLOGY_JSON),
        loadLocalDataset(LOCAL_KANGDRANG_JSON),
        loadLocalDataset(LOCAL_HONORIFIC_TERMS_JSON)
    ]);

    const totalLoaded = (enDzData?.length || 0) + (collectedData?.length || 0) + (terminology2026Data?.length || 0) + (countriesData?.length || 0) + (publicServiceData?.length || 0) + (placeNamesData?.length || 0) + (dzEnData?.length || 0) + (dzDzData?.length || 0) + (dzDzColloquialData?.length || 0) + (tenseData?.length || 0) + (additionalTerminologyData?.length || 0) + (kangdrangData?.length || 0) + (honorificTermsData?.length || 0);

    if (totalLoaded > 0) {
        enDzEntries.length = 0;
        dzEnEntries.length = 0;
        dzDzEntries.length = 0;
        tenseEntries.length = 0;
    }

    isBulkLoadingDictionaries = true;
    if (enDzData) loadDictionaryData(enDzData, 'en-dz', LOCAL_EN_DZ_JSON);
    if (collectedData) loadDictionaryData(collectedData, 'en-dz', LOCAL_COLLECTED_TERMINOLOGY_JSON);
    if (terminology2026Data) loadDictionaryData(terminology2026Data, 'en-dz', LOCAL_TERMINOLOGY_2026_JSON);
    if (countriesData) loadDictionaryData(countriesData, 'countries', LOCAL_COUNTRIES_JSON);
    if (publicServiceData) loadDictionaryData(publicServiceData, 'public-service', LOCAL_PUBLIC_SERVICE_JSON);
    if (placeNamesData) loadDictionaryData(placeNamesData, 'place-names', LOCAL_PLACE_NAMES_JSON);
    if (dzEnData) loadDictionaryData(dzEnData, 'dz-en', LOCAL_DZ_EN_JSON);
    if (dzDzData) loadDictionaryData(dzDzData, 'dz-dz', LOCAL_DZ_DZ_JSON);
    if (dzDzColloquialData) loadDictionaryData(dzDzColloquialData, 'dz-dz', LOCAL_DZ_DZ_COLLOQUIAL_JSON);
    if (tenseData) loadDictionaryData(tenseData, 'tense', LOCAL_TENSE_JSON);
    if (additionalTerminologyData) loadDictionaryData(additionalTerminologyData, 'en-dz', LOCAL_ADDITIONAL_TERMINOLOGY_JSON);
    if (kangdrangData) loadDictionaryData(kangdrangData, 'dz-dz', LOCAL_KANGDRANG_JSON);
    if (honorificTermsData) loadDictionaryData(honorificTermsData, 'dz-dz', LOCAL_HONORIFIC_TERMS_JSON);

    // Merge with any manual edits from the Admin Panel
    const overrides = { enDz: 'en-dz', dzEn: 'dz-en', dzDz: 'dz-dz', tenses: 'tense' };
    Object.entries(overrides).forEach(([key, savedDirection]) => {
        const saved = readSavedEntries(key);
        if (saved.length) loadDictionaryData(saved, savedDirection, 'Local Overrides');
    });
    isBulkLoadingDictionaries = false;
    rebuildSearchIndices();
    currentEntries = getEntriesForDirection(direction);

    if (statusEl) {
        statusEl.style.display = 'none';
    }

    updateDictionaryCounts();
    renderBrowseTable(direction);
    updateWordOfTheDay();
    renderDictionaryUpdateStatus(publicServiceData?.length || 0);
}

const fieldLabels = {
    enDz: [
        { key: 'root', label: 'Root word' },
        { key: 'also', label: 'Also' },
        { key: 'type', label: 'Type' },
        { key: 'plural', label: 'Plural' },
        { key: 'verbalForm', label: 'Verbal form' },
        { key: 'comparative', label: 'Comparative form' },
        { key: 'equivalent', label: 'Dzongkha translation' }
    ],
    enEn: [
        { key: 'root', label: 'Root word' },
        { key: 'type', label: 'Part of speech' },
        { key: 'definition', label: 'Definition' },
        { key: 'synonyms', label: 'Synonyms' },
        { key: 'examples', label: 'Examples' }
    ],
    countries: [
        { key: 'root', label: 'Country' },
        { key: 'countryDz', label: 'Country (Dzongkha)' },
        { key: 'equivalent', label: 'Capital' },
        { key: 'capitalDz', label: 'Capital (Dzongkha)' }
    ],
    publicService: [
        { key: 'root', label: 'English term' },
        { key: 'equivalent', label: 'Dzongkha translation' },
        { key: 'publicServiceYear', label: 'Public service year' },
        { key: 'serviceType', label: 'Service type' },
        { key: 'agencyClient', label: 'Agency / client' },
        { key: 'validityStatus', label: 'Validity status' },
        { key: 'sourceFile', label: 'Source file' },
        { key: 'sourceLocation', label: 'Source location' }
    ],
    placeNames: [
        { key: 'root', label: 'Village (Standardized)' },
        { key: 'equivalent', label: 'Village (Dzongkha)' },
        { key: 'chiwog', label: 'Chiwog (Standardized)' },
        { key: 'chiwogDz', label: 'Chiwog (Dzongkha)' },
        { key: 'gewog', label: 'Gewog (Standardized)' },
        { key: 'gewogDz', label: 'Gewog (Dzongkha)' },
        { key: 'dzongkhag', label: 'Dzongkhag' }
    ],
    dzEn: [
        { key: 'root', label: 'Root word' },
        { key: 'type', label: 'Type' },
        { key: 'tenses', label: 'Tenses' },
        { key: 'short', label: 'Short' },
        { key: 'also', label: 'Also' },
        { key: 'syn', label: 'Syn.' },
        { key: 'app', label: 'App.' },
        { key: 'hon', label: 'Hon.' },
        { key: 'equivalentTerm', label: 'English equivalent' }
    ],
    dzDz: [
        { key: 'root', label: 'Root word' },
        { key: 'meaning', label: 'Meaning' },
        { key: 'honorific', label: 'ཞེ་ས།' }
    ],
    tense: [
        { key: 'past', label: 'Past' },
        { key: 'present', label: 'Present' },
        { key: 'future', label: 'Future' },
        { key: 'imperative', label: 'Imperative' }
    ]
};

function normalizeEnglish(value) {
    return String(value).normalize('NFKC').trim().toLowerCase();
}

function normalizeDzongkha(value) {
    return String(value)
        .trim()
        .replace(/[་།\s]+$/g, '');
}

function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function matchesNormalizedQuery(text, normalizedQuery, hasDz, exactOnly = false) {
    if (!text || !normalizedQuery) return false;
    const normalizedText = hasDz ? normalizeDzongkha(text) : normalizeEnglish(text);
    if (!normalizedText) return false;

    if (normalizedText === normalizedQuery) return true;
    if (hasDz) {
        if (exactOnly) return false;
        const pattern = new RegExp(`(?:^|[་།\\s])${escapeRegExp(normalizedQuery)}(?:$|[་།\\s])`);
        return pattern.test(normalizedText);
    }

    if (exactOnly) return false;
    const pattern = new RegExp(`(?:^|\\W)${escapeRegExp(normalizedQuery)}(?:$|\\W)`);
    return pattern.test(normalizedText);
}

function getDirectionLabel(searchDirection) {
    if (searchDirection === 'all') return 'All dictionaries';
    if (searchDirection === 'en-dz') return 'English → Dzongkha';
    if (searchDirection === 'countries') return 'Names of countries and capital';
    if (searchDirection === 'public-service') return 'Public Service Terminology';
    if (searchDirection === 'place-names') return 'Place names of Bhutan';
    if (searchDirection === 'dz-dz') return 'Dzongkha → Dzongkha';
    if (searchDirection === 'tense') return 'Tenses';
    return 'Dzongkha → English';
}

function getEntriesForDirection(directionKey) {
    if (directionKey === 'en-dz') return enDzEntries;
    if (directionKey === 'countries') return countryEntries;
    if (directionKey === 'public-service') return publicServiceEntries;
    if (directionKey === 'place-names') return placeNamesEntries;
    if (directionKey === 'dz-dz') return dzDzEntries;
    if (directionKey === 'tense') return tenseEntries;
    return dzEnEntries;
}

function readSavedEntries(key) {
    try {
        const saved = JSON.parse(localStorage.getItem(`dz_data_${key}`) || '[]');
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.warn(`Ignoring invalid saved ${key} entries:`, error);
        return [];
    }
}

// --- Favorites storage ---
function loadFavorites() {
    try { return JSON.parse(localStorage.getItem('dz_favorites') || '[]'); } catch (e) { return []; }
}

function saveFavorites(list) { try { localStorage.setItem('dz_favorites', JSON.stringify(list)); } catch (e) {} }

function loadHistory() {
    try { return JSON.parse(localStorage.getItem('dz_search_history') || '[]'); } catch (e) { return []; }
}

function saveHistory(list) {
    try { localStorage.setItem('dz_search_history', JSON.stringify(list)); } catch (e) {}
}

function addSearchHistory(query, searchDirection) {
    const cleanQuery = query.trim();
    if (!cleanQuery) return;
    const label = getDirectionLabel(searchDirection);
    const list = loadHistory().filter((item) => item.query !== cleanQuery);
    list.unshift({ query: cleanQuery, direction: searchDirection, label, savedAt: Date.now() });
    saveHistory(list.slice(0, 8));
    renderHistoryPanel();
}

function renderHistoryPanel() {
    if (!historyPanel) return;
    const list = loadHistory();
    if (!list.length) {
        historyPanel.innerHTML = '<div class="empty-state">No recent searches yet.</div>';
        return;
    }

    historyPanel.innerHTML = `
        <div class="panel-actions">
            <button id="clearHistory" class="load-json-button" type="button">Clear history</button>
        </div>
        ${list.map((item) => {
            const queryClass = /[\u0F00-\u0FFF]/.test(item.query) ? 'dzongkha-word' : 'english-word';
            return `
                <button class="history-item" type="button" data-history-query="${escapeHtml(item.query)}" data-history-direction="${escapeHtml(item.direction)}">
                    <span class="${queryClass}">${escapeHtml(item.query)}</span>
                    <small>${escapeHtml(item.label)}</small>
                </button>
            `;
        }).join('')}
    `;
}

function isFavorited(root) {
    const list = loadFavorites();
    return list.some((it) => it.root === root);
}

function toggleFavorite(entry) {
    const list = loadFavorites();
    const idx = list.findIndex((it) => it.root === entry.root);
    if (idx >= 0) {
        list.splice(idx, 1);
    } else {
        list.unshift({ root: entry.root, source: entry.source || 'local', savedAt: Date.now() });
    }
    saveFavorites(list);
    renderFavoritesPanel();
}

function renderFavoritesPanel() {
    const list = loadFavorites();
    if (!favoritesPanel) return;
    if (list.length === 0) {
        favoritesPanel.innerHTML = '<div class="empty-state">No favourites yet. Open a result and click the star to save words here.</div>';
        return;
    }
    favoritesPanel.innerHTML = `
        <div class="panel-actions">
            <button id="exportFavs" class="load-json-button">Export favourites</button>
            <button id="clearFavs" class="load-json-button">Clear all</button>
        </div>
        <div class="fav-list">${list.map((f) => {
            const wordClass = /[\u0F00-\u0FFF]/.test(f.root) ? 'dzongkha-word' : 'english-word';
            return `<div class="fav-item"><button type="button" data-favorite-root="${escapeHtml(f.root)}" class="fav-open"><span class="${wordClass}">${escapeHtml(f.root)}</span><small>View result</small></button><button data-root="${escapeHtml(f.root)}" class="similar-link remove-fav">Remove</button></div>`;
        }).join('')}</div>
    `;

    const exportBtn = document.getElementById('exportFavs');
    if (exportBtn) exportBtn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'dzongkha_favorites.json';
        document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    });

    const clearBtn = document.getElementById('clearFavs');
    if (clearBtn) clearBtn.addEventListener('click', () => { if (confirm('Clear all favorites?')) { saveFavorites([]); renderFavoritesPanel(); } });

    favoritesPanel.querySelectorAll('.remove-fav').forEach((b) => b.addEventListener('click', (e) => {
        const root = b.dataset.root; const l = loadFavorites(); const idx = l.findIndex(x=>x.root===root); if (idx>=0) { l.splice(idx,1); saveFavorites(l); renderFavoritesPanel(); }
    }));

    favoritesPanel.querySelectorAll('.fav-open').forEach((button) => button.addEventListener('click', () => {
        const root = button.dataset.favoriteRoot || '';
        if (!root) return;
        switchView('search');
        inputElement.value = root;
        updateSuggestions();
        searchWord();
        window.setTimeout(() => inputElement.focus(), 420);
    }));
}

if (favoritesButton) {
    favoritesButton.addEventListener('click', () => {
        switchView('favorites');
        renderFavoritesPanel();
    });
}

// --- Word of the Day ---
function updateWordOfTheDay() {
    try {
        const combined = [...dzDzEntries, ...dzEnEntries, ...enDzEntries, ...tenseEntries].filter(Boolean);
        if (!combined.length || !wordOfDayEl) return;
        const days = Math.floor(Date.now() / 86400000);
        const idx = days % combined.length;
        const w = combined[idx];
        const root = w.root || 'རྫོང་ཁ།';
        const hasDz = /[\u0F00-\u0FFF]/.test(root);
        const rootClass = hasDz ? 'uchen-word' : 'english-word';
        const translation = w.equivalent || w.equivalentTerm || w.meaning || 'Dzongkha language';
        const translationClass = /[\u0F00-\u0FFF]/.test(translation) ? 'dzongkha-word' : 'english-word';
        const source = w.source || 'Bilingual Dictionary';
        wordOfDayEl.innerHTML = `
            <div class="daily-label">Word of the day</div>
            <div class="daily-word ${rootClass}">${escapeHtml(root)}</div>
            <div class="daily-translation ${translationClass}">${escapeHtml(translation)}</div>
            <div class="daily-meta">
                <span>Daily learning</span>
                <span>${escapeHtml(source)}</span>
            </div>
            <button class="daily-action" type="button" data-daily-word="${escapeHtml(root)}">Search this word</button>
            <button class="daily-action daily-alert-action" type="button" data-enable-daily-alerts>${localStorage.getItem(DAILY_WORD_ALERTS_KEY) === 'true' ? 'Daily alerts enabled' : 'Enable daily alerts'}</button>
        `;
        scheduleDailyWordAlert(w);
    } catch (e) {}
}

function playDailyWordChime() {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.12);
        gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.12, audioContext.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.45);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start();
        oscillator.stop(audioContext.currentTime + 0.45);
    } catch (e) {}
}

async function enableDailyWordAlerts(button) {
    if (!('Notification' in window)) {
        button.textContent = 'Browser alerts unavailable';
        return;
    }
    if (Notification.permission === 'default') await Notification.requestPermission();
    if (Notification.permission !== 'granted') {
        button.textContent = 'Notifications blocked';
        return;
    }
    try { localStorage.setItem(DAILY_WORD_ALERTS_KEY, 'true'); } catch (e) {}
    button.textContent = 'Daily alerts enabled';
    playDailyWordChime();
}

function scheduleDailyWordAlert(word) {
    try {
        if (localStorage.getItem(DAILY_WORD_ALERTS_KEY) !== 'true') return;
        const today = new Date().toISOString().slice(0, 10);
        if (localStorage.getItem(DAILY_WORD_LAST_ALERT_KEY) === today) return;
        localStorage.setItem(DAILY_WORD_LAST_ALERT_KEY, today);
        const title = `Word of the day: ${word.root || 'Dzongkha'}`;
        const body = word.equivalent || word.equivalentTerm || word.meaning || 'Open the dictionary to learn today\'s word.';
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, { body, icon: './assets/icon-192.png', tag: 'dzongkha-word-of-the-day' });
            playDailyWordChime();
        }
        const list = getNotifications();
        list.push({ id: `word-of-day-${today}`, title, message: body, createdAt: new Date().toISOString() });
        saveNotifications(list.slice(-30));
        updateNotificationBadge();
    } catch (e) {}
}

// --- Notifications ---
function getNotifications() { try { return JSON.parse(localStorage.getItem('dz_notifications') || '[]'); } catch (e) { return []; } }
function saveNotifications(list) { try { localStorage.setItem('dz_notifications', JSON.stringify(list)); } catch (e) {} }

async function loadSharedNotifications() {
    try {
        const response = await fetch(`${SHARED_NOTIFICATIONS_JSON}?v=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) return;
        const shared = await response.json();
        if (!Array.isArray(shared)) return;
        const merged = new Map(getNotifications()
            .filter((notification) => !REMOVED_NOTIFICATION_IDS.has(notification.id))
            .map((notification) => [notification.id, notification]));
        shared
            .filter((notification) => !REMOVED_NOTIFICATION_IDS.has(notification.id))
            .forEach((notification) => merged.set(notification.id || `shared-${notification.createdAt}`, notification));
        saveNotifications(Array.from(merged.values()).slice(-50));
    } catch (e) {}
}

function publishAdditionalTerminologyNotice() {
    const list = getNotifications();
    if (list.some((notification) => notification.id === ADDITIONAL_UPDATE_ID)) return;

    saveNotifications([...list, {
        id: ADDITIONAL_UPDATE_ID,
        title: 'Dictionary update available',
        message: `A new terminology update adds ${ADDITIONAL_UPDATE_COUNT.toLocaleString()} entries across four dictionaries. Reopen the app while connected to the internet to sync the latest data.`,
        createdAt: '2026-08-19T00:00:00.000Z',
        categories: ADDITIONAL_UPDATE_CATEGORIES
    }]);
}

function publishDictionaryCleanupNotice() {
    const list = getNotifications();
    if (list.some((notification) => notification.id === DICTIONARY_CLEANUP_UPDATE_ID)) return;

    saveNotifications([...list, {
        id: DICTIONARY_CLEANUP_UPDATE_ID,
        title: 'Dictionary data updated',
        message: 'Duplicate data from Collected Terminology, coined and contributed by Kunzang Dorji (Gov Tech), has been removed so search results appear only once. Collected Terminology now has its own dictionary direction name based on its category.',
        createdAt: '2026-08-26T00:00:00.000Z'
    }]);
}

function normalizeNotificationTimes() {
    const list = getNotifications();
    const fixedTimes = new Set(['2026-08-19T00:00:00.000Z', '2026-08-26T00:00:00.000Z']);
    let changed = false;
    const normalized = list.map((notification) => {
        if (!fixedTimes.has(notification.createdAt)) return notification;
        changed = true;
        return { ...notification, createdAt: new Date().toISOString() };
    });
    if (changed) saveNotifications(normalized);
}

function formatNotificationTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Time unavailable';
    return new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short'
    }).format(date);
}

function renderDictionaryUpdateStatus(loadedCount = PUBLIC_SERVICE_UPDATE_COUNT) {
    const statusPanel = document.getElementById('dictionaryUpdateStatus');
    if (!statusPanel) return;

    statusPanel.innerHTML = `
        <div class="update-status-header">
            <div>
                <p class="section-kicker">Latest data sync</p>
                <h3>Public Service Terminology is live</h3>
            </div>
            <span class="update-status-pill">Synced</span>
        </div>
        <p class="update-status-copy">Search the complete English–Dzongkha public-service collection, including service year, work type, validity, agency, and source details.</p>
        <div class="update-status-grid">
            <div><strong>${loadedCount.toLocaleString()}</strong><span>unique entries</span></div>
            <div><strong>2018–2026</strong><span>service period</span></div>
            <div><strong>77</strong><span>source files</span></div>
        </div>
        <div class="update-category-list">
            ${PUBLIC_SERVICE_UPDATE_DETAILS.map((detail) => `<span>${escapeHtml(detail)}</span>`).join('')}
        </div>
    `;
}

function getNotificationReadIds() {
    try {
        const value = JSON.parse(localStorage.getItem(NOTIFICATION_READ_IDS_KEY) || '[]');
        return new Set(Array.isArray(value) ? value : []);
    } catch (e) {
        return new Set();
    }
}

function saveNotificationReadIds(ids) {
    try { localStorage.setItem(NOTIFICATION_READ_IDS_KEY, JSON.stringify([...ids])); } catch (e) {}
}

function getNotificationId(notification, index) {
    return notification.id || `notification-${notification.createdAt || index}`;
}

function prepareInterfaceUpdateNotification() {
    if (localStorage.getItem(NOTIFICATION_READ_IDS_KEY)) return;
    const readIds = new Set(
        getNotifications()
            .map((notification, index) => getNotificationId(notification, index))
            .filter((id) => id !== INTERFACE_UPDATE_ID)
    );
    saveNotificationReadIds(readIds);
}

function updateNotificationBadge() {
    const list = getNotifications();
    const readIds = getNotificationReadIds();
    const unreadCount = list.filter((notification, index) => !readIds.has(getNotificationId(notification, index))).length;
    const badge = document.getElementById('notifBadge');
    if (badge) {
        badge.textContent = unreadCount;
        badge.hidden = unreadCount === 0;
    }
}

function markNotificationsAsRead() {
    const list = getNotifications();
    saveNotificationReadIds(new Set(list.map((notification, index) => getNotificationId(notification, index))));
    updateNotificationBadge();
}

function renderNotificationSection() {
    const list = getNotifications().slice().reverse(); // Newest first
    if (!notificationSummary) return;

    if (!list.length) {
        notificationSummary.innerHTML = '<div class="empty-state">No notifications yet. Admin updates will appear here.</div>';
        return;
    }

    notificationSummary.innerHTML = list.map(n => {
        const isDzongkha = /[\u0F00-\u0FFF]/.test(n.message);
        const fontClass = isDzongkha ? 'dzongkha-word' : 'english-word';
        return `
        <div class="notif-item">
            <div class="notif-icon">
                <svg class="icon" viewBox="0 0 24 24"><path d="M18 16v-5a6 6 0 1 0-12 0v5l-2 2v1h16v-1l-2-2Zm-8 5h4a2 2 0 0 1-4 0Z"/></svg>
            </div>
            <div class="notif-body">
                <strong class="notif-title">${escapeHtml(n.title || 'Dictionary update')}</strong>
                <p class="notif-msg ${fontClass}">${escapeHtml(n.message)}</p>
                ${Array.isArray(n.categories) ? `<div class="notif-tags">${n.categories.map((category) => `<span>${escapeHtml(category)}</span>`).join('')}</div>` : ''}
                <span class="notif-time">${escapeHtml(formatNotificationTime(n.createdAt))}</span>
            </div>
        </div>
    `;
    }).join('');
}

function showLatestNotification() {
    normalizeNotificationTimes();
    prepareInterfaceUpdateNotification();
    updateNotificationBadge();
    renderNotificationSection();
    renderDictionaryUpdateStatus();
}

function loadDictionaryData(data, directionKey, fileName) {
    const normalized = normalizeJsonArray(data);
    if (!normalized) return;

    const cleaned = [];
    for (const entry of normalized) {
        try {
            if (!entry.root && !(entry.present || entry.future || entry.past || entry.imperative)) {
                continue; // Skip invalid entries without crashing
            }
            const e = { ...entry };
            if (!e.root) e.root = e.present || e.future || e.past || e.imperative;
            if (!e.source) e.source = fileName;
            if (fileName === LOCAL_COLLECTED_TERMINOLOGY_JSON && !e.dictionaryLabel) {
                e.dictionaryLabel = 'Collected terminology';
            }
            if (fileName === LOCAL_TERMINOLOGY_2026_JSON && !e.dictionaryLabel) {
                e.dictionaryLabel = 'Terminology 2026';
            }
            if (fileName === LOCAL_PUBLIC_SERVICE_JSON) {
                e.dictionaryLabel = 'Public Service Terminology';
            }
            if (fileName === LOCAL_PLACE_NAMES_JSON) {
                e.dictionaryLabel = 'Place names of Bhutan';
            }
            if (fileName === LOCAL_HONORIFIC_TERMS_JSON) {
                e.dictionaryLabel = 'ཕལ་སྐད་ཞེ་སའི་རྣམ་གཞག་སྐར་མེའི་འོད་ཟེར།';
            }
            cleaned.push(e);
        } catch (err) {
            console.warn(`Skipping invalid entry in ${fileName}:`, err);
        }
    }

    if (directionKey === 'en-dz') {
        cleaned.forEach(item => enDzEntries.push(item));
    } else if (directionKey === 'countries') {
        cleaned.forEach(item => countryEntries.push(item));
    } else if (directionKey === 'public-service') {
        cleaned.forEach(item => publicServiceEntries.push(item));
    } else if (directionKey === 'place-names') {
        cleaned.forEach(item => placeNamesEntries.push(item));
    } else if (directionKey === 'dz-dz') {
        cleaned.forEach(item => dzDzEntries.push(item));
    } else if (directionKey === 'tense') {
        cleaned.forEach(item => tenseEntries.push(item));
    } else {
        cleaned.forEach(item => dzEnEntries.push(item));
    }

    if (isBulkLoadingDictionaries) return;

    rebuildSearchIndices();

    updateDictionaryCounts();
    renderBrowseTable(directionKey);

    try {
        if (autoDetectCheckbox && !autoDetectCheckbox.checked && direction !== directionKey) {
            setDirection(directionKey, true);
        }
    } catch (e) {}
}

if (loadJsonButton && jsonFileInput) {
    loadJsonButton.addEventListener('click', () => jsonFileInput.click());
    jsonFileInput.addEventListener('change', async (event) => {
        const files = Array.from(event.target.files || []);
        if (files.length === 0) return;

        for (const file of files) {
            try {
                const data = await readJsonFile(file);
                const directionKey = inferDirectionFromFileName(file.name) || (Array.isArray(data) && data[0] && ('past' in data[0] || 'future' in data[0] || 'imperative' in data[0]) ? 'tense' : (Array.isArray(data) && data[0] && 'equivalentTerm' in data[0] ? 'dz-en' : 'dz-dz'));
                loadDictionaryData(data, directionKey, file.name);
            } catch (error) {
                renderMessage(`Could not parse ${file.name}: ${error.message}`, true);
            }
        }
        jsonFileInput.value = '';
    });
}

function setDirection(newDirection, skipDefaultMessage = false) {
    direction = newDirection;
    currentEntries = getEntriesForDirection(direction);
    directionButtons.forEach((button) => {
        button.classList.toggle('active', button.dataset.direction === newDirection);
    });

    if (newDirection === 'dz-en') {
        inputElement.placeholder = 'Enter Dzongkha Word (e.g. རྫོང་ཁ།)';
    } else if (newDirection === 'dz-dz') {
        inputElement.placeholder = 'Enter a Dzongkha word for Dzongkha definitions';
    } else if (newDirection === 'tense') {
        inputElement.placeholder = 'Search any tense form';
    } else {
        inputElement.placeholder = 'Enter an English word';
    }

    inputElement.value = '';
    suggestions.hidden = true;
    inputElement.setAttribute('aria-expanded', 'false');
    if (clearSearchButton) clearSearchButton.hidden = true;
    
    if (!skipDefaultMessage) {
        renderMessage('Search for a word to see its translation and term details.');
    }

    // Toggle search button font for Dzongkha vs English searches
    searchButton.classList.toggle('dzongkha-word', newDirection !== 'en-dz');
    searchButton.classList.toggle('english-word', newDirection === 'en-dz');
}

function renderMessage(message, isError = false) {
    activeEntryImageRequest += 1;
    const errorClass = isError ? 'error' : '';
    resultElement.classList.remove('has-results', 'has-selected-result');
    resultElement.innerHTML = `<div class="message ${errorClass}">${message}</div>`;
}

function resetSearchResults() {
    activeEntryImageRequest += 1;
    resultElement.classList.remove('has-results', 'has-selected-result');
    resultElement.innerHTML = `
        <div class="notice search-empty">
            <div><strong>Your next word is waiting.</strong><span>Search in English or Dzongkha to explore trusted definitions.</span></div>
        </div>`;
}

function renderClickableText(value, valueClass) {
    let text = String(value);
    text = text.replace(/\s+([.,;:!?।།])/g, '$1');
    const isDzongkha = valueClass.includes('dzongkha-word');
    const wordRegex = /([ༀ-࿿]+(?:[་།]+)?|[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)?)([.,;:!?।།]*)/g;

    let result = '';
    let lastIndex = 0;
    let match;

    while ((match = wordRegex.exec(text)) !== null) {
        const [fullMatch, wordPart, punctuation] = match;
        result += escapeHtml(text.slice(lastIndex, match.index));

        if (isDzongkha && /[ༀ-࿿]/.test(wordPart)) {
            const rootValue = normalizeDzongkha(wordPart);
            result += `<button type="button" class="inline-link ${valueClass}" data-root="${rootValue}">${escapeHtml(wordPart)}</button>${escapeHtml(punctuation)}`;
        } else if (!isDzongkha && /[A-Za-z0-9]/.test(wordPart)) {
            const rootValue = normalizeEnglish(wordPart);
            result += `<button type="button" class="inline-link ${valueClass}" data-root="${rootValue}">${escapeHtml(wordPart)}</button>${escapeHtml(punctuation)}`;
        } else {
            result += escapeHtml(fullMatch);
        }

        lastIndex = match.index + fullMatch.length;
    }

    result += escapeHtml(text.slice(lastIndex));
    return result;
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function normalizeCountryFlagName(value) {
    return String(value || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/&/g, ' and ')
        .replace(/\([^)]*\)/g, ' ')
        .replace(/\bthe\b/g, ' ')
        .replace(/[^a-z0-9]+/g, ' ')
        .trim()
        .replace(/\s+/g, ' ');
}

function getCountryCodeIndex() {
    if (countryCodeIndex) return countryCodeIndex;
    countryCodeIndex = new Map(Object.entries(COUNTRY_CODE_ALIASES));

    if (typeof Intl.DisplayNames === 'function') {
        const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
        for (let first = 65; first <= 90; first += 1) {
            for (let second = 65; second <= 90; second += 1) {
                const code = String.fromCharCode(first, second);
                const name = regionNames.of(code);
                if (name && name !== code) countryCodeIndex.set(normalizeCountryFlagName(name), code);
            }
        }
        Object.entries(COUNTRY_CODE_ALIASES).forEach(([name, code]) => countryCodeIndex.set(name, code));
    }

    return countryCodeIndex;
}

function getCountryFlagCode(countryName) {
    return getCountryCodeIndex().get(normalizeCountryFlagName(countryName)) || '';
}

function renderCountryFlag(entry) {
    if (!/^\d+$/.test(String(entry.no || ''))) return '';
    const countryName = String(entry.root || '').trim();
    const countryCode = getCountryFlagCode(countryName);
    if (!countryCode) return '';
    const flagUrl = `${COUNTRY_FLAG_CDN_URL}/${countryCode.toLowerCase()}.png`;

    return `
        <figure class="country-flag-figure" data-country-flag>
            <img
                src="${flagUrl}"
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
                data-country-flag-image
                alt="Flag of ${escapeHtml(countryName)}">
            <figcaption>
                <span><strong>${escapeHtml(countryName)}</strong> · National flag</span>
                <a href="https://restcountries.com/docs/countries" target="_blank" rel="noopener noreferrer">Flag source</a>
            </figcaption>
        </figure>`;
}

function getEntryImageTopic(query, groups) {
    const hasCountryResult = groups.some(({ entries, type }) =>
        type === 'countries' && entries.some((entry) => /^\d+$/.test(String(entry.no || '')))
    );
    if (hasCountryResult) return null;

    const englishEntries = groups
        .filter(({ type }) => type === 'enDz')
        .flatMap(({ entries }) => entries.slice(0, 20))
        .filter((entry) => isSuitableImageRoot(String(entry.root || '').split(/[,;|]+/)[0].trim()))
        .sort((a, b) => getImageEntryRank(a) - getImageEntryRank(b));

    if (!englishEntries.length) return null;

    const candidates = [query];
    englishEntries.forEach((entry) => candidates.push(entry.root, entry.also));

    for (const candidate of candidates) {
        if (!candidate || /[\u0F00-\u0FFF]/.test(candidate)) continue;
        const terms = String(candidate).split(/[,;/|]+/);
        for (const term of terms) {
            const topic = ENTRY_IMAGE_TOPICS[normalizeEnglish(term)];
            if (topic) return topic;
        }
    }

    const bestEntry = englishEntries.find((entry) => normalizeEnglish(entry.root) === normalizeEnglish(query))
        || englishEntries[0];
    const root = String(bestEntry.root || '').split(/[,;|]+/)[0].trim();
    if (!isSuitableImageRoot(root)) return null;

    return { title: root, label: root };
}

function isEnglishNounEntry(entry) {
    const type = String(entry?.type || '').trim().toLowerCase();
    return type === 'n' || /(^|[\s,./(])noun(?=$|[\s,./)་])/.test(type);
}

function getImageEntryRank(entry) {
    if (isEnglishNounEntry(entry)) return 0;
    if (!String(entry?.type || '').trim()) return 1;
    return 2;
}

function isSuitableImageRoot(root) {
    return root.length > 0
        && root.length <= 100
        && /[A-Za-z]/.test(root)
        && !/[<>\[\]{}"`]/.test(root);
}

function renderEntryImagePlaceholder(topic) {
    return `
        <figure class="entry-image-card is-loading" data-entry-image aria-label="Reference picture for ${escapeHtml(topic.label)}">
            <div class="entry-image-skeleton" role="status">
                <span class="visually-hidden">Loading picture for ${escapeHtml(topic.label)}</span>
            </div>
        </figure>`;
}

function getWikipediaImage(topic) {
    const cacheKey = normalizeEnglish(topic.title);
    if (entryImageCache.has(cacheKey)) return entryImageCache.get(cacheKey);

    const request = (async () => {
        const commonParams = {
            action: 'query',
            format: 'json',
            formatversion: '2',
            origin: '*',
            redirects: '1',
            prop: 'pageimages|info',
            inprop: 'url',
            piprop: 'thumbnail|name',
            pilicense: 'free',
            pithumbsize: '960'
        };
        const exactData = await fetchWikipediaData({ ...commonParams, titles: topic.title });
        const exactPages = exactData?.query?.pages || [];
        let page = exactPages.find((item) => item.thumbnail?.source);
        let isRelatedMatch = false;

        // Broaden to related results when the exact page has no usable image. The
        // interface explicitly labels these automated matches as approximate.
        if (!page) {
            const searchData = await fetchWikipediaData({
                ...commonParams,
                generator: 'search',
                gsrsearch: topic.title,
                gsrnamespace: '0',
                gsrlimit: '5'
            });
            const rankedPages = [...(searchData?.query?.pages || [])]
                .sort((a, b) => (a.index ?? Number.MAX_SAFE_INTEGER) - (b.index ?? Number.MAX_SAFE_INTEGER));
            page = rankedPages.find((item) => item.thumbnail?.source);
            isRelatedMatch = Boolean(page);
        }
        if (!page) return null;

        const fileTitle = page.pageimage ? `File:${page.pageimage}` : '';
        return {
            src: page.thumbnail.source,
            width: page.thumbnail.width,
            height: page.thumbnail.height,
            matchedTitle: page.title || topic.title,
            isRelatedMatch,
            articleUrl: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(topic.title)}`,
            fileUrl: fileTitle
                ? `https://en.wikipedia.org/wiki/${encodeURIComponent(fileTitle).replace('%3A', ':')}`
                : (page.fullurl || 'https://en.wikipedia.org/')
        };
    })();

    entryImageCache.set(cacheKey, request);
    request.catch(() => entryImageCache.delete(cacheKey));
    return request;
}

async function fetchWikipediaData(parameters) {
    const params = new URLSearchParams(parameters);
    const response = await fetch(`${WIKIPEDIA_API_URL}?${params}`, {
        cache: 'force-cache',
        credentials: 'omit'
    });
    if (!response.ok) throw new Error(`Wikipedia image request failed: ${response.status}`);
    return response.json();
}

async function hydrateEntryImage(topic, requestId) {
    const slot = resultElement.querySelector('[data-entry-image]');
    if (!slot) return;

    try {
        const image = await withTimeout(getWikipediaImage(topic), 8000, null);
        if (!image || requestId !== activeEntryImageRequest || !resultElement.contains(slot)) {
            if (resultElement.contains(slot)) slot.remove();
            return;
        }

        slot.classList.remove('is-loading');
        slot.innerHTML = `
            <img
                src="${escapeHtml(image.src)}"
                width="${image.width}"
                height="${image.height}"
                loading="lazy"
                decoding="async"
                referrerpolicy="no-referrer"
                alt="${escapeHtml(topic.label)} reference image from Wikipedia">
            <figcaption>
                <div class="entry-image-caption-row">
                    <span><strong>${escapeHtml(topic.label)}</strong> · ${image.isRelatedMatch ? `Related to “${escapeHtml(image.matchedTitle)}”` : 'Reference picture'}</span>
                    <span class="entry-image-links">
                        <a href="${escapeHtml(image.fileUrl)}" target="_blank" rel="noopener noreferrer">Credit &amp; licence</a>
                        <a href="${escapeHtml(image.articleUrl)}" target="_blank" rel="noopener noreferrer">Wikipedia</a>
                    </span>
                </div>
                <p class="entry-image-disclaimer" role="note"><strong>Image note:</strong> This automatically selected related web image may not fully match the intended Dzongkha meaning or every sense of the English term.</p>
            </figcaption>`;

        const img = slot.querySelector('img');
        img?.addEventListener('error', () => slot.remove(), { once: true });
    } catch (error) {
        if (requestId === activeEntryImageRequest && resultElement.contains(slot)) slot.remove();
        console.warn(`Could not load the reference picture for ${topic.label}:`, error);
    }
}

function renderPronunciationControls(root) {
    if (!/[A-Za-z]/.test(root)) return '';

    return `
        <div class="pronunciation-panel" data-pronunciation>
            <span class="pronunciation-label">Pronunciation</span>
            <div class="pronunciation-actions">
                <button type="button" class="audio-btn pronunciation-btn" data-root-audio="${escapeHtml(root)}" data-pronunciation-accent="en-GB" aria-label="Play UK pronunciation of ${escapeHtml(root)}">
                    <span aria-hidden="true">🇬🇧</span> UK
                </button>
                <button type="button" class="audio-btn pronunciation-btn" data-root-audio="${escapeHtml(root)}" data-pronunciation-accent="en-US" aria-label="Play US pronunciation of ${escapeHtml(root)}">
                    <span aria-hidden="true">🇺🇸</span> US
                </button>
            </div>
            <span class="pronunciation-help">Clear UK and US recordings from Wikimedia Commons—no synthetic device voice.</span>
            <span class="pronunciation-status" data-pronunciation-status aria-live="polite"></span>
        </div>`;
}

function getRecordedPronunciations(root) {
    const cacheKey = normalizeEnglish(root);
    if (pronunciationCache.has(cacheKey)) return pronunciationCache.get(cacheKey);

    const cleanRoot = cacheKey
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[’']/g, '-')
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/-+/g, '-');
    if (!cleanRoot) return Promise.resolve([]);

    const titles = [`File:En-uk-${cleanRoot}.ogg`, `File:En-us-${cleanRoot}.ogg`];
    const params = new URLSearchParams({
        action: 'query',
        format: 'json',
        formatversion: '2',
        origin: '*',
        prop: 'videoinfo',
        viprop: 'url|derivatives',
        titles: titles.join('|')
    });

    const request = fetch(`${WIKIMEDIA_COMMONS_API_URL}?${params}`, {
        cache: 'force-cache',
        credentials: 'omit'
    }).then(async (response) => {
        if (!response.ok) throw new Error(`Pronunciation request failed: ${response.status}`);
        const data = await response.json();
        const recordings = (data?.query?.pages || [])
            .filter((page) => page.videoinfo?.[0]?.url)
            .map((page) => {
                const info = page.videoinfo[0];
                const mp3 = (info.derivatives || []).find((item) => String(item.type || '').startsWith('audio/mpeg'));
                const accent = /en-uk-/i.test(page.title) ? 'en-GB' : (/en-us-/i.test(page.title) ? 'en-US' : '');
                return {
                    audio: mp3?.src || info.url,
                    text: '',
                    sourceUrl: info.descriptionurl || '',
                    license: null,
                    accent
                };
            })
            .filter((item) => item.accent);
        recordings.forEach((recording) => {
            if (typeof Audio !== 'function') return;
            recording.player = new Audio(recording.audio);
            recording.player.preload = 'auto';
            recording.player.load();
        });
        return recordings;
    }).catch((error) => {
        pronunciationCache.delete(cacheKey);
        throw error;
    });

    pronunciationCache.set(cacheKey, request);
    return request;
}

function stopActivePronunciation() {
    if (activePronunciationAudio) {
        activePronunciationAudio.pause();
        activePronunciationAudio.currentTime = 0;
        activePronunciationAudio = null;
    }
}

function setPronunciationStatus(button, message, isError = false) {
    const panel = button.closest('[data-pronunciation]');
    const status = panel?.querySelector('[data-pronunciation-status]');
    if (!status) return;
    status.textContent = message;
    status.classList.toggle('is-error', isError);
}

function setRecordedPronunciationStatus(button, message, recording) {
    setPronunciationStatus(button, message);
    const status = button.closest('[data-pronunciation]')?.querySelector('[data-pronunciation-status]');
    if (!status) return;

    const sourceUrl = /^https?:\/\//i.test(recording.sourceUrl || '')
        ? recording.sourceUrl
        : 'https://commons.wikimedia.org/';
    const sourceLink = document.createElement('a');
    sourceLink.href = sourceUrl;
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener noreferrer';
    sourceLink.textContent = 'Audio source';
    status.append(' · ', sourceLink);

    if (/^https?:\/\//i.test(recording.license?.url || '')) {
        const licenseLink = document.createElement('a');
        licenseLink.href = recording.license.url;
        licenseLink.target = '_blank';
        licenseLink.rel = 'noopener noreferrer';
        licenseLink.textContent = recording.license.name || 'Licence';
        status.append(' · ', licenseLink);
    }
}

async function playEnglishPronunciation(root, accent, button) {
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    setPronunciationStatus(button, 'Preparing pronunciation…');

    try {
        const pronunciations = await withTimeout(getRecordedPronunciations(root), 5000, []);
        const recording = pronunciations.find((item) => item.accent === accent);
        const accentLabel = accent === 'en-GB' ? 'UK' : 'US';
        if (!recording) {
            setPronunciationStatus(button, `A clear recorded ${accentLabel} pronunciation is not available for this term.`, true);
            return;
        }

        stopActivePronunciation();
        const audio = recording.player || new Audio(recording.audio);
        audio.currentTime = 0;
        activePronunciationAudio = audio;
        audio.addEventListener('ended', () => { if (activePronunciationAudio === audio) activePronunciationAudio = null; }, { once: true });
        await audio.play();
        setRecordedPronunciationStatus(button, `Playing recorded ${accentLabel} pronunciation${recording.text ? ` · ${recording.text}` : ''}.`, recording);
    } catch (error) {
        const accentLabel = accent === 'en-GB' ? 'UK' : 'US';
        setPronunciationStatus(button, `The recorded ${accentLabel} pronunciation could not be loaded.`, true);
    } finally {
        button.disabled = false;
        button.removeAttribute('aria-busy');
    }
}

function toLabel(key) {
    return String(key)
        .replace(/([A-Z])/g, ' $1')
        .replace(/[_-]+/g, ' ')
        .trim()
        .split(/\s+/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

function getFieldDefinitions(entry, entryType) {
    const fields = fieldLabels[entryType] ? [...fieldLabels[entryType]] : [];
    const knownKeys = new Set(fields.map((field) => field.key).concat(['root', 'source', 'dictionaryLabel']));
    Object.keys(entry)
        .filter((key) => !knownKeys.has(key))
        .sort()
        .forEach((key) => fields.push({ key, label: toLabel(key) }));
    return fields;
}

function renderCard(entry, entryType, animationIndex = 0) {
    const fields = getFieldDefinitions(entry, entryType);
    const isEnglishRoot = ['enDz', 'enEn', 'countries', 'publicService', 'placeNames'].includes(entryType);
    
    // Determine flags based on direction
    const rootFlag = isEnglishRoot ? '🇬🇧' : '🇧🇹';
    const transFlag = entryType === 'enDz' ? '🇧🇹' : (entryType === 'dzEn' ? '🇬🇧' : '');

    const details = fields
        .filter((field) => field.key !== 'root' && entry[field.key] && entry[field.key].toString().trim().length > 0)
        .map((field) => {
            let valueClass = entryType === 'enDz' || entryType === 'publicService'
                ? (field.key === 'equivalent' ? 'dzongkha-word' : 'english-word')
                : 'dzongkha-word';
            if (entryType === 'enEn') valueClass = 'english-word';
            if (entryType === 'dzEn' && field.key === 'equivalentTerm') valueClass = 'english-word';
            if (entryType === 'dzDz') valueClass = 'dzongkha-word';
            if (entryType === 'tense') valueClass = 'dzongkha-word';

            const rawValue = entry[field.key];
            const clickableKeys = ['equivalent', 'equivalentTerm', 'honorific', 'also', 'synonyms', 'past', 'present', 'future', 'imperative'];
            const rawDisplay = (clickableKeys.includes(field.key) || (field.key === 'meaning' && entryType !== 'dzDz'))
                ? renderClickableText(rawValue, valueClass)
                : `<span class="${valueClass}">${escapeHtml(rawValue)}</span>`;
            const displayValue = field.key === 'meaning'
                ? `<span class="meaning-text ${valueClass}">${rawDisplay}</span>`
                : rawDisplay;

            // Render 'Type' as a badge, others as standard items
            if (field.key === 'type') {
                return `<div class="details-item"><strong>${field.label}</strong><span class="type-badge">${displayValue}</span></div>`;
            }

            return `<div class="details-item"><strong>${field.label}</strong><span>${displayValue}</span></div>`;
        })
        .join('');

    const directionLabel = entry.dictionaryLabel
        || (entryType === 'enDz'
            ? 'English → Dzongkha'
            : entryType === 'enEn'
                ? 'English → English'
                : entryType === 'countries'
                    ? 'Names of countries and capital'
                    : entryType === 'publicService'
                        ? 'Public Service Terminology'
                        : entryType === 'placeNames'
                            ? 'Place names of Bhutan'
                            : (entryType === 'dzEn' ? 'Dzongkha → English' : (entryType === 'tense' ? 'Tenses' : 'Dzongkha → Dzongkha')));
    const mainWordClass = isEnglishRoot ? 'english-word' : 'uchen-word';
    const isHonorificTermsEntry = entry.source === LOCAL_HONORIFIC_TERMS_JSON
        || entry.dictionaryLabel === 'ཕལ་སྐད་ཞེ་སའི་རྣམ་གཞག་སྐར་མེའི་འོད་ཟེར།';
    const caption = entryType === 'tense'
        ? 'Verb tense forms'
        : isHonorificTermsEntry
            ? 'ཕལ་སྐད།'
            : '';
    const captionClass = isHonorificTermsEntry ? 'dzongkha-word' : 'english-word';
    const pronunciationControls = entryType === 'enDz' || entryType === 'enEn' ? renderPronunciationControls(entry.root) : '';
    const countryFlag = entryType === 'countries' ? renderCountryFlag(entry) : '';
    const sourceAttribution = entryType === 'enEn'
        ? `<div class="details-item"><strong>Source</strong><span class="english-word"><a href="https://en-word.net/" target="_blank" rel="noopener noreferrer">Open English WordNet 2025</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></span></div>`
        : '';

    return `
        <section class="dictionary-entry result-card" data-result-card tabindex="0" aria-label="Focus ${escapeHtml(entry.root)} result" style="--entry-index: ${animationIndex}">
            <h2 class="word ${mainWordClass}">
                <span class="lang-flag">${rootFlag}</span> ${escapeHtml(entry.root)}
                <button type="button" class="fav-btn ${isFavorited(entry.root)?'favorited':''}" data-root-fav="${escapeHtml(entry.root)}" title="Save favorite">☆</button>
            </h2>
            ${pronunciationControls}
            ${caption ? `<p class="translation-caption ${captionClass}"><span class="lang-flag">${transFlag}</span> ${caption}</p>` : ''}
            ${countryFlag}
            <div class="dictionary-details">
                ${details}
                ${sourceAttribution}
                <div class="details-item">
                    <strong>Dictionary direction</strong>
                    <span class="dictionary-direction-label">${directionLabel}</span>
                </div>
            </div>
        </section>
    `;
}

function getBrowseConfig(directionKey) {
    if (directionKey === 'en-dz') {
        return {
            title: 'English → Dzongkha entries',
            entries: enDzEntries,
            type: 'enDz',
            columns: [
                { key: 'root', label: 'Root word', className: 'english-word' },
                { key: 'equivalent', label: 'Dzongkha translation', className: 'dzongkha-word wide' },
                { key: 'type', label: 'Type', className: 'english-word' },
                { key: 'also', label: 'Also', className: 'english-word' },
                { key: 'plural', label: 'Plural', className: 'english-word' },
                { key: 'verbalForm', label: 'Verbal form', className: 'english-word' },
                { key: 'comparative', label: 'Comparative', className: 'english-word' }
            ]
        };
    }

    if (directionKey === 'countries') {
        const keys = new Set();
        countryEntries.forEach((entry) => Object.keys(entry).forEach((key) => keys.add(key)));
        const orderedKeys = ['root', 'equivalent', ...Array.from(keys).filter((key) => !['root', 'equivalent', 'source'].includes(key)).sort()];

        return {
            title: 'Country and capital entries',
            entries: countryEntries,
            type: 'countries',
            columns: orderedKeys
                .filter((key) => key !== 'source')
                .map((key) => ({
                    key,
                    label: key === 'root' ? 'Country'
                        : key === 'equivalent' ? 'Capital'
                        : key === 'countryDz' ? 'Country (Dzongkha)'
                        : key === 'capitalDz' ? 'Capital (Dzongkha)'
                        : toLabel(key),
                    className: key === 'equivalent' || key === 'root' ? 'english-word' : 'dzongkha-word wide'
                }))
        };
    }

    if (directionKey === 'public-service') {
        const keys = new Set();
        publicServiceEntries.forEach((entry) => Object.keys(entry).forEach((key) => keys.add(key)));
        const orderedKeys = ['root', 'equivalent', ...Array.from(keys).filter((key) => !['root', 'equivalent', 'source', 'no'].includes(key)).sort()];

        return {
            title: 'Public Service Terminology',
            entries: publicServiceEntries,
            type: 'publicService',
            columns: orderedKeys
                .filter((key) => key !== 'source')
                .map((key) => ({
                    key,
                    label: key === 'root' ? 'English term'
                        : key === 'equivalent' ? 'Dzongkha translation'
                        : toLabel(key),
                    className: key === 'equivalent' ? 'dzongkha-word wide' : 'english-word'
                }))
        };
    }

    if (directionKey === 'place-names') {
        const keys = new Set();
        placeNamesEntries.forEach((entry) => Object.keys(entry).forEach((key) => keys.add(key)));
        const orderedKeys = ['root', 'equivalent', ...Array.from(keys).filter((key) => !['root', 'equivalent', 'source', 'no'].includes(key)).sort()];

        return {
            title: 'Place names of Bhutan',
            entries: placeNamesEntries,
            type: 'placeNames',
            columns: orderedKeys
                .filter((key) => key !== 'source')
                .map((key) => ({
                    key,
                    label: key === 'root' ? 'Village (Standardized)'
                        : key === 'equivalent' ? 'Village (Dzongkha)'
                        : key === 'chiwog' ? 'Chiwog (Standardized)'
                        : key === 'chiwogDz' ? 'Chiwog (Dzongkha)'
                        : key === 'gewog' ? 'Gewog (Standardized)'
                        : key === 'gewogDz' ? 'Gewog (Dzongkha)'
                        : key === 'dzongkhag' ? 'Dzongkhag' : toLabel(key),
                    className: key === 'equivalent' || key === 'chiwogDz' || key === 'gewogDz' ? 'dzongkha-word wide' : 'english-word'
                }))
        };
    }

    if (directionKey === 'dz-dz') {
        return {
            title: 'Dzongkha definition entries',
            entries: dzDzEntries,
            type: 'dzDz',
            columns: [
                { key: 'root', label: 'Root word', className: 'uchen-word' },
                { key: 'meaning', label: 'Meaning', className: 'dzongkha-word wide' },
                { key: 'honorific', label: 'ཞེ་ས།', className: 'dzongkha-word wide' }
            ]
        };
    }

    if (directionKey === 'tense') {
        return {
            title: 'Tense entries',
            entries: tenseEntries,
            type: 'tense',
            columns: [
                { key: 'past', label: 'Past', className: 'dzongkha-word' },
                { key: 'present', label: 'Present', className: 'dzongkha-word' },
                { key: 'future', label: 'Future', className: 'dzongkha-word' },
                { key: 'imperative', label: 'Imperative', className: 'dzongkha-word' }
            ]
        };
    }

    return {
        title: 'Dzongkha → English entries',
        entries: dzEnEntries,
        type: 'dzEn',
            columns: [
                { key: 'root', label: 'Root word', className: 'uchen-word' },
                { key: 'equivalentTerm', label: 'English equivalent', className: 'english-word' },
                { key: 'type', label: 'Type', className: 'english-word' },
                { key: 'tenses', label: 'Tenses', className: 'dzongkha-word' },
                { key: 'short', label: 'Short', className: 'dzongkha-word' },
                { key: 'also', label: 'Also', className: 'english-word' },
                { key: 'syn', label: 'Syn.', className: 'dzongkha-word' },
                { key: 'app', label: 'App.', className: 'dzongkha-word' },
                { key: 'hon', label: 'Hon.', className: 'dzongkha-word' }
            ]
    };
}

let browseTableState = {
    currentDirection: 'dz-en',
    sortKey: 'root',
    sortOrder: 'asc',
    filterText: '',
    displayRows: 50,
    currentPage: 1
};

function filterAndSortBrowseEntries(entries, config, filterText, sortKey, sortOrder) {
    let filtered = entries;
    if (filterText.trim()) {
        const searchTerm = filterText.toLowerCase();
        filtered = entries.filter((entry) => {
            return config.columns.some((col) => {
                const value = entry[col.key] || '';
                return value.toString().toLowerCase().includes(searchTerm);
            });
        });
    }

    // Sort entries
    const sorted = [...filtered].sort((a, b) => {
        const aVal = (a[sortKey] || '').toString();
        const bVal = (b[sortKey] || '').toString();
        const comparison = aVal.localeCompare(bVal);
        return sortOrder === 'asc' ? comparison : -comparison;
    });

    return sorted;
}

function renderBrowseTableHeader(config, sortKey, sortOrder) {
    return config.columns.map((column) => {
        const isSorted = sortKey === column.key;
        const icon = isSorted ? (sortOrder === 'asc' ? '↑' : '↓') : '';
        return `<th scope="col" class="browse-header ${isSorted ? 'sorted' : 'sortable'}" data-sort-key="${column.key}">${escapeHtml(column.label)} <span class="sort-icon">${icon}</span></th>`;
    }).join('');
}

function renderBrowseTable(directionKey = 'dz-en') {
    if (!browseTableWrap) return;
    const config = getBrowseConfig(directionKey);
    const rows = config.entries || [];

    browseTableState.currentDirection = directionKey;
    browseTableState.sortKey = 'root';
    browseTableState.sortOrder = 'asc';
    browseTableState.filterText = '';
    browseTableState.currentPage = 1;

    if (browseTableTitle) browseTableTitle.textContent = config.title;
    if (browseTableCount) browseTableCount.textContent = `${formatCount(rows.length)} entries`;

    if (!rows.length) {
        browseTableWrap.innerHTML = '<div class="notice">No entries loaded for this collection yet.</div>';
        return;
    }

    // Create table toolbar with search and controls
    const toolbar = document.createElement('div');
    toolbar.className = 'browse-table-search-bar';
    toolbar.innerHTML = `
        <div class="search-input-wrapper">
            <svg class="search-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m20.5 19.1-4.6-4.6a7 7 0 1 0-1.4 1.4l4.6 4.6 1.4-1.4ZM5 10.5a5.5 5.5 0 1 1 11 0 5.5 5.5 0 0 1-11 0Z"/></svg>
            <input type="text" class="browse-table-search" placeholder="Filter entries..." aria-label="Filter dictionary entries">
        </div>
        <div class="browse-table-info">
            <span class="browse-results-count">Showing <strong>0</strong> of <strong>${formatCount(rows.length)}</strong> entries</span>
        </div>
    `;
    browseTableWrap.innerHTML = '';
    browseTableWrap.appendChild(toolbar);

    // Create scrollable table container
    const tableContainer = document.createElement('div');
    tableContainer.className = 'browse-table-container';
    tableContainer.style.overflowX = 'auto'; // Force horizontal scroll for wide tables on mobile

    const table = document.createElement('table');
    table.className = 'dictionary-table';
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    headerRow.innerHTML = renderBrowseTableHeader(config, 'root', 'asc');
    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody = document.createElement('tbody');
    tbody.className = 'browse-table-body';
    table.appendChild(tbody);
    tableContainer.appendChild(table);
    browseTableWrap.appendChild(tableContainer);

    // Render initial rows
    renderBrowseTableRows(config, rows, tbody, browseTableWrap);

    // Add event listeners
    const searchInput = browseTableWrap.querySelector('.browse-table-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            browseTableState.filterText = e.target.value;
            browseTableState.currentPage = 1;
            renderBrowseTableRows(config, rows, tbody, browseTableWrap);
        });
    }

    // Add header click listeners for sorting
    const headers = thead.querySelectorAll('.browse-header');
    headers.forEach((header) => {
        header.addEventListener('click', () => {
            const sortKey = header.dataset.sortKey;
            if (browseTableState.sortKey === sortKey) {
                browseTableState.sortOrder = browseTableState.sortOrder === 'asc' ? 'desc' : 'asc';
            } else {
                browseTableState.sortKey = sortKey;
                browseTableState.sortOrder = 'asc';
            }
            browseTableState.currentPage = 1;
            // Update header display
            headers.forEach((h) => {
                h.classList.remove('sorted');
                h.classList.add('sortable');
                h.querySelector('.sort-icon').textContent = '';
            });
            header.classList.remove('sortable');
            header.classList.add('sorted');
            header.querySelector('.sort-icon').textContent = browseTableState.sortOrder === 'asc' ? '↑' : '↓';
            renderBrowseTableRows(config, rows, tbody, browseTableWrap);
        });
    });
}

function renderBrowseTableRows(config, allRows, tbody, browseTableWrap) {
    const filtered = filterAndSortBrowseEntries(
        allRows,
        config,
        browseTableState.filterText,
        browseTableState.sortKey,
        browseTableState.sortOrder
    );

    // Update result count
    const countSpan = browseTableWrap.querySelector('.browse-results-count');
    if (countSpan) {
        const resultCount = filtered.length;
        countSpan.innerHTML = `Showing <strong>${formatCount(resultCount)}</strong> of <strong>${formatCount(allRows.length)}</strong> entries`;
    }

    tbody.innerHTML = filtered.map((entry) => `
        <tr class="browse-table-row" data-browse-row="${escapeHtml(entry.root || '')}" data-browse-type="${config.type}">
            ${config.columns.map((column) => {
                const value = entry[column.key] || '';
                return `<td class="${column.className || ''}">${escapeHtml(value)}</td>`;
            }).join('')}
        </tr>
    `).join('');

    // Add row click listeners
    const rows = tbody.querySelectorAll('.browse-table-row');
    rows.forEach((row) => {
        row.addEventListener('click', () => {
            const root = row.dataset.browseRow;
            if (root && inputElement) {
                switchView('search');
                inputElement.value = root;
                window.setTimeout(() => searchWord(), 100);
            }
        });
    });
}

function renderEntry(entry, entryType) {
    activeEntryImageRequest += 1;
    resultElement.classList.add('has-results');
    resultElement.classList.remove('has-selected-result');
    resultElement.innerHTML = renderCard(entry, entryType);
}

function addIndexedEntry(map, key, entry) {
    const cleanKey = String(key).trim();
    if (!cleanKey) return;
    if (!Array.isArray(map[cleanKey])) map[cleanKey] = [];
    if (!map[cleanKey].includes(entry)) map[cleanKey].push(entry);
}

function getIndexedMatches(index, ...keys) {
    const matches = [];
    keys.forEach((key) => {
        (index[key] || []).forEach((entry) => {
            if (!matches.includes(entry)) matches.push(entry);
        });
    });
    return matches;
}

function getEntrySignature(entry, entryType) {
    const fields = entryType === 'tense'
        ? ['past', 'present', 'future', 'imperative']
        : ['root', 'equivalent', 'equivalentTerm', 'meaning', 'honorific', 'definition', 'type', 'also', 'dictionaryLabel', 'source'];
    return fields.map((field) => entry[field] || '').join('|');
}

function uniqueEntries(entries, entryType) {
    const seen = new Set();
    return entries.filter((entry) => {
        const signature = getEntrySignature(entry, entryType);
        if (seen.has(signature)) return false;
        seen.add(signature);
        return true;
    });
}

function uniqueEntriesByLabel(entries) {
    const seen = new Set();
    return entries.filter((entry) => {
        const label = String(entry.root || entry.present || entry.future || entry.past || entry.imperative || '').trim();
        if (!label) return false;
        const key = label.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

function indexEntryField(map, entry, value) {
    if (!value) return;
    const text = String(value).trim();
    if (!text) return;

    const variants = [text, ...text.split(/[།༎]\s*|[,;|/]+/)]
        .map((variant) => variant.trim())
        .filter(Boolean);
    variants.forEach((variant) => {
        const dzKey = normalizeDzongkha(variant);
        const enKey = normalizeEnglish(variant);

        if (dzKey) addIndexedEntry(map, dzKey, entry);
        if (enKey) addIndexedEntry(map, enKey, entry);
        if (variant !== dzKey && variant !== enKey) addIndexedEntry(map, variant, entry);
    });
}

function buildIndex(entries, directionKey) {
    return entries.reduce((map, entry) => {
        if (!entry.root) return map;

        const fieldsToIndex = directionKey === 'en-dz'
            ? ['root', 'also', 'plural', 'verbalForm', 'comparative', 'equivalent']
            : directionKey === 'countries' || directionKey === 'public-service' || directionKey === 'place-names'
                ? Object.keys(entry).filter((key) => !['source', 'no'].includes(key))
                : directionKey === 'dz-dz'
                    ? ['root', 'meaning', 'honorific']
                    : ['root', 'also', 'syn', 'short', 'app', 'hon', 'equivalentTerm'];

        fieldsToIndex.forEach((field) => indexEntryField(map, entry, entry[field]));
        return map;
    }, Object.create(null));
}

function buildTenseIndex(entries) {
    return entries.reduce((map, entry) => {
        ['root', 'past', 'present', 'future', 'imperative', 'meaning'].forEach((field) => {
            const value = entry[field];
            if (!value) return;
            const values = String(value).split(/[\s,;|/]+/).filter(Boolean);
            values.push(String(value));
            values.forEach((item) => {
                const dzKey = normalizeDzongkha(item);
                const enKey = normalizeEnglish(item);
                if (dzKey) addIndexedEntry(map, dzKey, entry);
                if (enKey && enKey !== dzKey) addIndexedEntry(map, enKey, entry);
            });
        });
        return map;
    }, Object.create(null));
}

function rebuildSearchIndices() {
    dzEnIndex = buildIndex(dzEnEntries, 'dz-en');
    enDzIndex = buildIndex(enDzEntries, 'en-dz');
    countriesIndex = buildIndex(countryEntries, 'countries');
    publicServiceIndex = buildIndex(publicServiceEntries, 'public-service');
    placeNamesIndex = buildIndex(placeNamesEntries, 'place-names');
    dzDzIndex = buildIndex(dzDzEntries, 'dz-dz');
    tenseIndex = buildTenseIndex(tenseEntries);
}

function findTenseMatches(query) {
    const dzNorm = normalizeDzongkha(query);
    const enNorm = normalizeEnglish(query);
    const keys = [dzNorm, enNorm, query].filter(Boolean);
    const matches = getIndexedMatches(tenseIndex, ...keys);
    if (matches.length) return uniqueEntries(matches, 'tense');
    return searchEntriesByQuery(tenseEntries, 'tense', query, dzNorm || enNorm, /[\u0F00-\u0FFF]/.test(query));
}

function entryMatchesQuery(entry, normalizedQuery, hasDz, directionKey) {
    const fields = directionKey === 'en-dz'
        ? ['root', 'also', 'plural', 'verbalForm', 'comparative']
        : directionKey === 'countries' || directionKey === 'public-service'
            ? Object.keys(entry).filter((key) => !['source', 'no'].includes(key))
            : directionKey === 'dz-dz'
                ? ['root', 'meaning', 'honorific']
                : ['root', 'also', 'syn', 'short', 'app', 'hon', 'equivalentTerm'];

    return fields.some((field) => {
        const value = entry[field];
        if (!value) return false;
        return matchesNormalizedQuery(value, normalizedQuery, hasDz, directionKey === 'dz-dz');
    });
}

function suggestionMatchesQuery(entry, normalizedQuery, hasDz) {
    const fields = hasDz
        ? ['root', 'past', 'present', 'future', 'imperative', 'meaning', 'honorific', 'equivalent', 'also', 'syn', 'short', 'app', 'hon', 'equivalentTerm', 'countryDz', 'capitalDz', 'chiwogDz', 'gewogDz']
        : ['root', 'also', 'plural', 'verbalForm', 'comparative', 'equivalent', 'chiwog', 'gewog', 'dzongkhag'];

    return fields.some((field) => {
        const value = entry[field];
        if (!value) return false;
        return matchesNormalizedQuery(value, normalizedQuery, hasDz);
    });
}

function searchEntriesByQuery(entries, directionKey, query, normalizedQuery, hasDz) {
    const index = directionKey === 'dz-en'
        ? dzEnIndex
        : directionKey === 'countries'
            ? countriesIndex
            : directionKey === 'public-service'
                ? publicServiceIndex
                : directionKey === 'place-names'
                    ? placeNamesIndex
                    : directionKey === 'dz-dz'
                        ? dzDzIndex
                        : directionKey === 'en-dz'
                            ? enDzIndex
                            : tenseIndex;

    const exactMatches = uniqueEntries(
        getIndexedMatches(index, normalizedQuery, query),
        directionKey === 'dz-en' ? 'dzEn' : directionKey === 'countries' ? 'countries' : directionKey === 'public-service' ? 'publicService' : directionKey === 'place-names' ? 'placeNames' : directionKey === 'dz-dz' ? 'dzDz' : directionKey === 'en-dz' ? 'enDz' : 'tense'
    );
    if (exactMatches.length) return exactMatches;

    const filtered = entries.filter((entry) => entryMatchesQuery(entry, normalizedQuery, hasDz, directionKey));
    return uniqueEntries(filtered, directionKey === 'dz-en' ? 'dzEn' : directionKey === 'countries' ? 'countries' : directionKey === 'public-service' ? 'publicService' : directionKey === 'place-names' ? 'placeNames' : directionKey === 'dz-dz' ? 'dzDz' : directionKey === 'en-dz' ? 'enDz' : 'tense');
}

function getSearchGroups(query, normalizedQuery) {
    return {
        dzEn: searchEntriesByQuery(dzEnEntries, 'dz-en', query, normalizedQuery, /[\u0F00-\u0FFF]/.test(query)),
        dzDz: searchEntriesByQuery(dzDzEntries, 'dz-dz', query, normalizedQuery, /[\u0F00-\u0FFF]/.test(query)),
        enDz: searchEntriesByQuery(enDzEntries, 'en-dz', query, normalizedQuery, /[\u0F00-\u0FFF]/.test(query)),
        enEn: findEnglishDefinitionMatches(query),
        countries: searchEntriesByQuery(countryEntries, 'countries', query, normalizedQuery, false),
        publicService: searchEntriesByQuery(publicServiceEntries, 'public-service', query, normalizedQuery, /[\u0F00-\u0FFF]/.test(query)),
        placeNames: searchEntriesByQuery(placeNamesEntries, 'place-names', query, normalizedQuery, false),
        tense: findTenseMatches(query)
    };
}

function getOrderedSearchGroups(groups, hasDz) {
    return hasDz
        ? [
            { entries: groups.dzEn, type: 'dzEn' },
            { entries: groups.dzDz, type: 'dzDz' },
            { entries: groups.publicService, type: 'publicService' },
            { entries: groups.tense, type: 'tense' }
        ]
        : [
            { entries: groups.enDz, type: 'enDz' },
            { entries: groups.enEn, type: 'enEn' },
            { entries: groups.publicService, type: 'publicService' },
            { entries: groups.placeNames, type: 'placeNames' },
            { entries: groups.countries, type: 'countries' }
        ];
}

function ensureDictionariesReady() {
    if (!dictionaryInitializationPromise) {
        dictionaryInitializationPromise = initializeLocalDictionaries().catch((error) => {
            dictionaryInitializationPromise = null;
            throw error;
        });
    }
    return dictionaryInitializationPromise;
}

function getQuickLookupSource(entry, entryType) {
    if (entryType === 'enEn') return 'Open English WordNet 2025';
    if (entry.dictionaryLabel) return entry.dictionaryLabel;

    const sourceLabels = {
        [LOCAL_EN_DZ_JSON]: 'English–Dzongkha Dictionary',
        [LOCAL_DZ_EN_JSON]: 'Dzongkha–English Dictionary',
        [LOCAL_DZ_DZ_JSON]: 'Dzongkha Dictionary',
        [LOCAL_DZ_DZ_COLLOQUIAL_JSON]: 'Colloquial Terminology',
        [LOCAL_TENSE_JSON]: 'Dzongkha Tenses',
        [LOCAL_COUNTRIES_JSON]: 'Countries and Capitals',
        [LOCAL_PUBLIC_SERVICE_JSON]: 'Public Service Terminology',
        [LOCAL_PLACE_NAMES_JSON]: 'Place Names of Bhutan',
        [LOCAL_ADDITIONAL_TERMINOLOGY_JSON]: 'Additional Terminology',
        [LOCAL_KANGDRANG_JSON]: 'Kangdrang Dictionary',
        [LOCAL_HONORIFIC_TERMS_JSON]: 'ཕལ་སྐད་ཞེ་སའི་རྣམ་གཞག་སྐར་མེའི་འོད་ཟེར།'
    };

    return sourceLabels[entry.source] || entry.source || getQuickLookupDirection(entry, entryType);
}

function getQuickLookupDefinition(entry, entryType) {
    if (entryType === 'enDz' || entryType === 'publicService') return entry.equivalent || '';
    if (entryType === 'enEn') return entry.definition || '';
    if (entryType === 'dzEn') return entry.equivalentTerm || '';
    if (entryType === 'dzDz') return entry.honorific || entry.meaning || '';
    if (entryType === 'placeNames') {
        return [
            entry.equivalent,
            entry.chiwog ? `Chiwog: ${entry.chiwog}` : '',
            entry.gewog ? `Gewog: ${entry.gewog}` : '',
            entry.dzongkhag ? `Dzongkhag: ${entry.dzongkhag}` : ''
        ].filter(Boolean).join(' · ');
    }
    if (entryType === 'countries') {
        return [
            entry.countryDz,
            entry.equivalent ? `Capital: ${entry.equivalent}` : '',
            entry.capitalDz
        ].filter(Boolean).join(' · ');
    }
    if (entryType === 'tense') {
        return [
            entry.present ? `Present: ${entry.present}` : '',
            entry.past ? `Past: ${entry.past}` : '',
            entry.future ? `Future: ${entry.future}` : '',
            entry.imperative ? `Imperative: ${entry.imperative}` : ''
        ].filter(Boolean).join(' · ');
    }
    return entry.meaning || entry.equivalent || entry.equivalentTerm || '';
}

function getQuickLookupDirection(entry, entryType) {
    if (entryType === 'enDz') return 'English → Dzongkha';
    if (entryType === 'enEn') return 'English → English';
    if (entryType === 'dzEn') return 'Dzongkha → English';
    if (entryType === 'dzDz') return 'Dzongkha → Dzongkha';
    if (entryType === 'tense') return 'Dzongkha tenses';
    if (entryType === 'countries') return 'Countries and capitals';
    if (entryType === 'publicService') return 'Public Service Terminology';
    if (entryType === 'placeNames') return 'Place names of Bhutan';
    return entry.dictionaryLabel || 'Dictionary';
}

function summarizeQuickLookupEntry(entry, entryType) {
    const headword = String(entry.root || entry.present || entry.future || entry.past || entry.imperative || '').trim();
    const definition = String(getQuickLookupDefinition(entry, entryType)).trim();
    return {
        headword,
        definition,
        source: getQuickLookupSource(entry, entryType),
        direction: getQuickLookupDirection(entry, entryType),
        type: String(entry.type || '').trim(),
        headwordHasDzongkha: /[\u0F00-\u0FFF]/.test(headword),
        definitionHasDzongkha: /[\u0F00-\u0FFF]/.test(definition)
    };
}

async function lookupDictionary(queryValue, options = {}) {
    const query = String(queryValue || '').normalize('NFC').trim().replace(/\s+/g, ' ');
    if (!query) return { query: '', language: 'unknown', resultCount: 0, results: [] };

    await ensureDictionariesReady();
    const hasDz = /[\u0F00-\u0FFF]/.test(query);
    const normalizedQuery = hasDz ? normalizeDzongkha(query) : normalizeEnglish(query);
    if (!hasDz) await ensureEnglishDefinitionsForQuery(query);

    const orderedGroups = getOrderedSearchGroups(getSearchGroups(query, normalizedQuery), hasDz);
    const limit = options.all
        ? Number.POSITIVE_INFINITY
        : Math.max(1, Math.min(Number(options.limit) || 8, 20));
    const results = [];

    if (options.balanced) {
        orderedGroups.forEach((group) => {
            if (results.length >= limit || !group.entries.length) return;
            results.push(summarizeQuickLookupEntry(group.entries[0], group.type));
        });
        for (const group of orderedGroups) {
            for (const entry of group.entries.slice(1)) {
                if (results.length >= limit) break;
                results.push(summarizeQuickLookupEntry(entry, group.type));
            }
            if (results.length >= limit) break;
        }
    } else {
        for (const group of orderedGroups) {
            for (const entry of group.entries) {
                if (results.length >= limit) break;
                results.push(summarizeQuickLookupEntry(entry, group.type));
            }
            if (results.length >= limit) break;
        }
    }

    const resultCount = orderedGroups.reduce((total, group) => total + group.entries.length, 0);
    return {
        query,
        language: hasDz ? 'dzongkha' : 'english',
        resultCount,
        results
    };
}

window.DzongkhaDictionary = Object.freeze({
    ensureReady: ensureDictionariesReady,
    lookup: lookupDictionary,
    playPronunciation: playEnglishPronunciation,
    isQuickLookupMode: QUICK_LOOKUP_MODE
});

function renderSearchCards(query, groups, similarDirection) {
    const cards = [];
    groups.forEach(({ entries, type }) => {
        entries.slice(0, 20).forEach((entry) => cards.push(renderCard(entry, type, cards.length)));
    });

    if (!cards.length) return false;
    resultElement.classList.add('has-results');
    resultElement.classList.remove('has-selected-result');
    const countLabel = `${cards.length} ${cards.length === 1 ? 'result' : 'results'}`;
    const imageTopic = getEntryImageTopic(query, groups);
    const imageRequestId = ++activeEntryImageRequest;
    resultElement.innerHTML = `
        <div class="result-summary">
            <div>
                <span class="result-summary-label">Matches for</span>
                <strong>${escapeHtml(query)}</strong>
            </div>
            <span class="result-summary-count">${countLabel}</span>
        </div>
        ${imageTopic ? renderEntryImagePlaceholder(imageTopic) : ''}
        ${cards.join('')}`;
    if (imageTopic) hydrateEntryImage(imageTopic, imageRequestId);
    const firstPronunciationRoot = resultElement.querySelector('[data-root-audio]')?.dataset.rootAudio;
    if (firstPronunciationRoot) getRecordedPronunciations(firstPronunciationRoot).catch(() => {});
    const similar = renderSimilar(query, similarDirection || direction);
    if (similar) resultElement.appendChild(similar);
    scrollToResults();
    return true;
}

async function searchWord() {
    const query = inputElement.value.trim();
    if (!query) {
        renderMessage('Please enter a word to search.', true);
        scrollToResults();
        return;
    }
    const hasDz = /[\u0F00-\u0FFF]/.test(query);
    const normalizedQuery = hasDz ? normalizeDzongkha(query) : normalizeEnglish(query);
    const searchRequestId = ++activeDictionarySearchRequest;
    const loadingStartedAt = performance.now();
    renderLoadingMessage('Searching dictionary…');
    scrollToResults();
    await new Promise((resolve) => window.requestAnimationFrame(resolve));
    if (searchRequestId !== activeDictionarySearchRequest || inputElement.value.trim() !== query) return;

    addSearchHistory(query, 'all');
    if (!hasDz) {
        await ensureEnglishDefinitionsForQuery(query);
        if (searchRequestId !== activeDictionarySearchRequest || inputElement.value.trim() !== query) return;
    }
    const groups = getSearchGroups(query, normalizedQuery);
    const searchGroups = getOrderedSearchGroups(groups, hasDz);

    const remainingLoadingTime = 120 - (performance.now() - loadingStartedAt);
    if (remainingLoadingTime > 0) {
        await new Promise((resolve) => window.setTimeout(resolve, remainingLoadingTime));
    }
    if (searchRequestId !== activeDictionarySearchRequest || inputElement.value.trim() !== query) return;

    if (renderSearchCards(query, searchGroups, hasDz ? 'all-dz' : 'en-dz')) return;

    renderMessage(`No entry found for "${query}". Try a different spelling or check the source data.`, true);
    scrollToResults();
}

function renderLoadingMessage(message) {
    activeEntryImageRequest += 1;
    resultElement.classList.remove('has-results', 'has-selected-result');
    resultElement.innerHTML = `<div class="dictionary-loading" role="status" aria-live="polite"><span class="dictionary-loading-orbit" aria-hidden="true"><img src="assets/app-logo.png" alt=""></span><span>${escapeHtml(message)}</span></div>`;
}

/**
 * Smoothly scrolls to the results area on mobile devices
 */
function scrollToResults() {
    if (document.documentElement.clientWidth <= 1040) {
        const resultsArea = document.querySelector('.results-area');
        if (resultsArea) {
            const offset = 72; // Account for the sticky top bar
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = resultsArea.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    }
}

function updateSuggestions() {
    const query = inputElement.value.trim();
    if (clearSearchButton) clearSearchButton.hidden = !query;
    if (!query) {
        suggestions.hidden = true;
        inputElement.setAttribute('aria-expanded', 'false');
        resetSearchResults();
        return;
    }

    // Toggle input/search button font dynamically when the user types Dzongkha
    const hasDz = /[\u0F00-\u0FFF]/.test(query);
    if (englishDefinitionPrefetchTimer) clearTimeout(englishDefinitionPrefetchTimer);
    if (!hasDz) {
        const shardName = getEnglishDefinitionShardName(query);
        if (!englishDefinitionShards.has(shardName)) {
            englishDefinitionPrefetchTimer = window.setTimeout(() => {
                englishDefinitionPrefetchTimer = 0;
                loadEnglishDefinitionShard(shardName).catch(() => {});
            }, 140);
        }
    }
    if (inputElement.classList.contains('dzongkha-word') !== hasDz) {
        inputElement.classList.toggle('dzongkha-word', hasDz);
        inputElement.classList.toggle('english-word', !hasDz);
        searchButton.classList.toggle('dzongkha-word', hasDz);
        searchButton.classList.toggle('english-word', !hasDz);
    }

    const sourceList = hasDz 
        ? [...dzEnEntries, ...dzDzEntries, ...tenseEntries, ...countryEntries, ...publicServiceEntries, ...placeNamesEntries] 
        : [...enDzEntries, ...countryEntries, ...publicServiceEntries, ...placeNamesEntries];

    const normalizedQuery = hasDz ? normalizeDzongkha(query) : normalizeEnglish(query);
    const matches = uniqueEntriesByLabel(sourceList.filter((entry) => suggestionMatchesQuery(entry, normalizedQuery, hasDz))).slice(0, 8);

    if (matches.length === 0) {
        suggestions.hidden = true;
        inputElement.setAttribute('aria-expanded', 'false');
        return;
    }

    suggestions.hidden = false;
    inputElement.setAttribute('aria-expanded', 'true');
    suggestions.innerHTML = matches.map((entry) => {
        const label = entry.root || entry.present || entry.future || entry.past || entry.imperative;
        const display = hasDz ? `<span class="dzongkha-word">${label}</span>` : `<span class="english-word">${label}</span>`;
        return `<button type="button" class="suggestion-item" role="option" data-value="${label}">${display}</button>`;
    }).join('');
}

function handleSuggestionClick(event) {
    const button = event.target.closest('.suggestion-item');
    if (!button) return;
    inputElement.value = button.dataset.value;
    suggestions.hidden = true;
    inputElement.setAttribute('aria-expanded', 'false');
    searchWord();
}

// Handle clicks on inline links inside result cards (equivalent/meaning)
resultElement.addEventListener('click', (e) => {
    const btn = e.target.closest('.inline-link');
    if (!btn) return;
    const val = btn.dataset.root;
    if (!val) return;
    const hasDz = /[\u0F00-\u0FFF]/.test(val);
    suggestions.hidden = true;
    inputElement.value = val;
    searchWord();
});

function selectResultCard(card) {
    if (!card) return;
    resultElement.classList.add('has-selected-result');
    resultElement.querySelectorAll('[data-result-card]').forEach((item) => {
        item.classList.toggle('is-selected', item === card);
    });
    card.classList.remove('selection-pulse');
    window.requestAnimationFrame(() => card.classList.add('selection-pulse'));
}

resultElement.addEventListener('click', (event) => {
    if (event.target.closest('button, a, input, select, textarea')) return;
    selectResultCard(event.target.closest('[data-result-card]'));
});

resultElement.addEventListener('error', (event) => {
    if (!event.target.matches?.('[data-country-flag-image]')) return;
    event.target.closest('[data-country-flag]')?.remove();
}, true);

resultElement.addEventListener('keydown', (event) => {
    if (event.target.closest('button, a, input, select, textarea')) return;
    const card = event.target.closest('[data-result-card]');
    if (!card || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    selectResultCard(card);
});

// Handle audio and favorite clicks
resultElement.addEventListener('click', (e) => {
    const audioBtn = e.target.closest('.audio-btn');
    if (audioBtn) {
        const root = audioBtn.dataset.rootAudio;
        if (!root) return;
        const accent = audioBtn.dataset.pronunciationAccent === 'en-GB' ? 'en-GB' : 'en-US';
        playEnglishPronunciation(root, accent, audioBtn);
        return;
    }

    const favBtn = e.target.closest('.fav-btn');
    if (favBtn) {
        const root = favBtn.dataset.rootFav;
        if (!root) return;
        // Try to find entry object
        const entry = [...dzDzEntries, ...dzEnEntries, ...enDzEntries].find((it) => it.root === root) || { root };
        toggleFavorite(entry);
        favBtn.classList.toggle('favorited', isFavorited(root));
        return;
    }
});

function primePronunciationOnIntent(event) {
    const button = event.target.closest('[data-root-audio]');
    if (!button) return;
    getRecordedPronunciations(button.dataset.rootAudio).catch(() => {});
}

resultElement.addEventListener('pointerover', primePronunciationOnIntent);
resultElement.addEventListener('focusin', primePronunciationOnIntent);

function renderSimilar(query, effectiveDirection) {
    const container = document.createElement('div');
    container.className = 'similar-container';
    const heading = document.createElement('h3');
    heading.textContent = 'Suggested words';
    heading.className = 'similar-heading';
    container.appendChild(heading);

    const hasDz = /[\u0F00-\u0FFF]/.test(query);
    let sourceList;
    const suggestionDirection = effectiveDirection || direction;
    if (suggestionDirection === 'en-dz') {
        sourceList = enDzEntries;
    } else if (suggestionDirection === 'dz-dz') {
        sourceList = dzDzEntries;
    } else if (suggestionDirection === 'tense') {
        sourceList = tenseEntries;
    } else {
        sourceList = hasDz ? [...dzEnEntries, ...dzDzEntries, ...tenseEntries] : enDzEntries;
    }
    const normalizedQuery = hasDz ? normalizeDzongkha(query) : normalizeEnglish(query);
    const matches = uniqueEntriesByLabel(sourceList.filter((entry) => {
        if (!hasDz) {
            const key = normalizeEnglish(entry.root || '');
            return key !== normalizedQuery && matchesNormalizedQuery(entry.root || '', normalizedQuery, false);
        }
        return ['root', 'past', 'present', 'future', 'imperative', 'meaning', 'honorific', 'equivalentTerm']
            .some((field) => {
                const value = entry[field];
                if (!value) return false;
                const normalized = normalizeDzongkha(value);
                return normalized !== normalizedQuery && matchesNormalizedQuery(value, normalizedQuery, true);
            });
    })).slice(0, 8);

    if (matches.length === 0) return null;

    const list = document.createElement('div');
    list.className = 'similar-list';

    matches.forEach((m) => {
        const link = document.createElement('a');
        link.href = 'javascript:void(0)';
        link.className = 'similar-link';
        if (hasDz) link.classList.add('dzongkha-word');
        link.dataset.value = m.root;
        link.textContent = m.root;
        link.addEventListener('click', () => {
            inputElement.value = m.root;
            searchWord();
        });
        list.appendChild(link);
    });

    container.appendChild(list);
    return container;
}

searchButton.addEventListener('click', searchWord);
inputElement.addEventListener('input', updateSuggestions);
inputElement.addEventListener('search', updateSuggestions);
inputElement.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        event.preventDefault();
        const activeSuggestion = document.activeElement?.closest('.suggestion-item');
        if (activeSuggestion) {
            activeSuggestion.click();
            return;
        }
        searchWord();
    } else if (event.key === 'ArrowDown') {
        const firstSuggestion = suggestions.querySelector('.suggestion-item');
        if (firstSuggestion && !suggestions.hidden) {
            event.preventDefault();
            firstSuggestion.focus();
        }
    } else if (event.key === 'Escape') {
        suggestions.hidden = true;
        inputElement.setAttribute('aria-expanded', 'false');
    }
});

if (clearSearchButton) {
    clearSearchButton.addEventListener('click', () => {
        inputElement.value = '';
        suggestions.hidden = true;
        inputElement.setAttribute('aria-expanded', 'false');
        clearSearchButton.hidden = true;
        resetSearchResults();
        inputElement.focus();
    });
}

suggestions.addEventListener('keydown', (event) => {
    const options = [...suggestions.querySelectorAll('.suggestion-item')];
    const index = options.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' && index >= 0 && index < options.length - 1) {
        event.preventDefault();
        options[index + 1].focus();
    } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        if (index > 0) options[index - 1].focus();
        else inputElement.focus();
    } else if (event.key === 'Escape') {
        suggestions.hidden = true;
        inputElement.setAttribute('aria-expanded', 'false');
        inputElement.focus();
    }
});

// Handle Splash Screen Actions
const splashOverlay = document.getElementById('appSplash');
const splashStartBtn = document.getElementById('splashStartBtn');
const splashThemeBtn = document.getElementById('splashThemeBtn');

function closeSplash() {
    if (!splashOverlay) return;
    splashOverlay.classList.add('hidden');
    splashOverlay.setAttribute('aria-hidden', 'true');
}

if (splashStartBtn) {
    splashStartBtn.addEventListener('click', () => {
        closeSplash();
        switchView('search');
        if (inputElement) window.setTimeout(() => inputElement.focus(), 420);
    });

    if (!QUICK_LOOKUP_MODE) {
        window.requestAnimationFrame(() => splashStartBtn.focus({ preventScroll: true }));
    }
}

if (splashThemeBtn) {
    splashThemeBtn.addEventListener('click', () => {
        if (themeToggle) themeToggle.click();
    });
}

if (splashOverlay) {
    splashOverlay.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        closeSplash();
        switchView('home');
        if (startLookupButton) startLookupButton.focus({ preventScroll: true });
    });
}

suggestions.addEventListener('click', handleSuggestionClick);

directionButtons.forEach((button) => {
    button.addEventListener('click', () => setDirection(button.dataset.direction));
});

browseCards.forEach((card) => {
    card.addEventListener('click', () => {
        const nextDirection = card.dataset.browseDirection || 'dz-en';
        setDirection(nextDirection);
        renderBrowseTable(nextDirection);
        if (browseTableWrap) {
            browseTableWrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

if (browseTableWrap) {
    browseTableWrap.addEventListener('click', (event) => {
        const row = event.target.closest('[data-browse-row]');
        if (!row) return;
        const root = row.dataset.browseRow || '';
        if (!root) return;
        inputElement.value = root;
        searchWord();
        switchView('search');
    });
}

if (historyPanel) {
    historyPanel.addEventListener('click', (event) => {
        const clearButton = event.target.closest('#clearHistory');
        if (clearButton) {
            saveHistory([]);
            renderHistoryPanel();
            return;
        }

        const button = event.target.closest('.history-item');
        if (!button) return;
        switchView('search');
        const savedDirection = button.dataset.historyDirection || 'all';
        if (savedDirection !== 'all') setDirection(savedDirection);
        inputElement.value = button.dataset.historyQuery || '';
        updateSuggestions();
        searchWord();
        window.setTimeout(() => inputElement.focus(), 420);
    });
}

if (!QUICK_LOOKUP_MODE) {
    setDirection(direction, true);
    updateWordOfTheDay();
    loadSharedNotifications().finally(showLatestNotification);
    renderHistoryPanel();
    ensureDictionariesReady();
}

// Keep the installed iOS app at its intended scale while preserving normal scrolling.
document.addEventListener('gesturestart', (event) => event.preventDefault(), { passive: false });
document.addEventListener('gesturechange', (event) => event.preventDefault(), { passive: false });
document.addEventListener('touchmove', (event) => {
    if (event.touches.length > 1) event.preventDefault();
}, { passive: false });

let lastTouchEndAt = 0;
document.addEventListener('touchend', (event) => {
    const now = Date.now();
    if (now - lastTouchEndAt < 300) event.preventDefault();
    lastTouchEndAt = now;
}, { passive: false });
