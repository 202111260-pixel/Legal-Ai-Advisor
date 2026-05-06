/**
 * Forecast — Predictive policing surface (Page 08).
 *
 * "نظام يتنبأ بالجريمة قبل ما تُبلَّغ" — predicts where in Oman cyber-
 * crime is most likely to spike in the next seven days, by governorate,
 * and produces a human-readable intelligence briefing for the selected
 * region using ZenMux (Claude Sonnet 4.5).
 *
 * Anatomy:
 *   01 · Hero — national rollup (4 KPIs)
 *   02 · Real-Oman governorate map (11 polygons, choropleth by risk)
 *   03 · Right rail — selected governorate detail (drivers, top crime,
 *                     CERT pulses, active domains, 7-day window)
 *   04 · ZenMux narrative briefing (3 paragraphs + watch items + caveats)
 *   05 · Watch list — top-5 governorates ranked by risk
 *   06 · 30-day forward strip — per-crime forecast curve
 *
 * Design laws (impeccable):
 *   · Restrained palette + heat scale (green-leaning ember → seal red).
 *   · Hairlines, no cards, mono numerics.
 *   · Map polygon hover lifts the silhouette by 1px and brightens the
 *     contour. Click selects.
 *   · Briefing fetch is debounced; abort is honoured on re-select.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { AppEyebrow, navigate } from './components/AppChrome.jsx';
import { usePrefs } from './lib/preferences.jsx';
import {
  GOVERNORATES, buildForecast, nationalRollup, forwardStrip, riskBand, confidenceBand,
} from './lib/forecast.js';
import { predictRegion } from './lib/zenmux.js';
import { fetchLiveSignals } from './lib/liveSignals.js';

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || '';

const REFRESH_MS = 60 * 60 * 1000;          // hourly

/* geoBoundaries Oman ADM-1 — real governorate polygons, public license */
const OMAN_GEOJSON_URL =
  'https://raw.githubusercontent.com/wmgeolab/geoBoundaries/main/releaseData/gbOpen/OMN/ADM1/geoBoundaries-OMN-ADM1.geojson';

/* match geoBoundaries shapeName → our internal id */
const NAME_TO_ID = {
  musandam:             'MA',
  'al buraimi':         'BU', buraimi: 'BU',
  'al batinah north':   'BN', 'north al batinah': 'BN', 'al batnah north': 'BN',
  'al batinah south':   'BS', 'south al batinah': 'BS', 'al batnah south': 'BS',
  'adh dhahirah':       'DH', 'al dhahirah': 'DH', 'az zahirah': 'DH',
  muscat:               'MU',
  'ad dakhiliyah':      'DK', 'al dakhiliyah': 'DK', 'ad dakhliyah': 'DK',
  'ash sharqiyah north':'SN', 'north ash sharqiyah': 'SN', 'al sharqiyah north': 'SN',
  'ash sharqiyah south':'SS', 'south ash sharqiyah': 'SS', 'al sharqiyah south': 'SS',
  'al wusta':           'WU', wusta: 'WU',
  dhofar:               'DF', zufar: 'DF',
};
function matchGovId(name = '') {
  const k = name.toLowerCase().trim().replace(/governorate/g, '').replace(/[\.’']/g, '').replace(/\s+/g, ' ').trim();
  return NAME_TO_ID[k] || NAME_TO_ID[k.replace(/^al /, '')] || NAME_TO_ID[`al ${k}`] || null;
}

export default function Forecast() {
  const { lang } = usePrefs();
  const ar  = lang === 'ar';
  const dir = ar ? 'rtl' : 'ltr';
  const display = ar ? 'font-display-ar' : 'font-display';
  const pick = (en, arT) => (ar ? (arT || en) : en);

  /* live clock — used for the hero "as-of" stamp */
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  /* live threat-intelligence signals (URLhaus + CIRCL CVE + Phishing.DB) — hourly */
  const [signals, setSignals]       = useState(null);
  const [feedStatus, setFeedStatus] = useState('idle');   /* idle | loading | live | error */
  const [feedError, setFeedError]   = useState(null);

  const refreshSignals = async () => {
    setFeedStatus((s) => (signals ? 'live' : 'loading'));
    try {
      const data = await fetchLiveSignals({ force: true });
      setSignals(data);
      setFeedStatus(data.degraded ? 'error' : 'live');
      setFeedError(data.degraded ? (data.errors?.[0] || 'feed unavailable') : null);
    } catch (e) {
      setFeedStatus('error');
      setFeedError(e.message || 'feed error');
    }
  };

  useEffect(() => {
    refreshSignals();                                          // first pull
    const id = setInterval(refreshSignals, REFRESH_MS);        // hourly
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const forecast = useMemo(() => buildForecast({ now, signals }), [now, signals]);
  const rollup   = useMemo(() => nationalRollup(forecast), [forecast]);
  const strip    = useMemo(() => forwardStrip({ now }), [now]);

  /* selected region — defaults to the highest-risk governorate */
  const [selectedId, setSelectedId] = useState(() => forecast[0].id);
  const selected = forecast.find((f) => f.id === selectedId) || forecast[0];

  /* ZenMux briefing */
  const [briefing, setBriefing] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!selected) return;
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setLoading(true); setError(null);
    predictRegion(selected, { signal: ac.signal })
      .then((b) => { if (!ac.signal.aborted) { setBriefing(b); setLoading(false); } })
      .catch((e) => {
        if (e?.name === 'AbortError') return;
        setError(e.message); setLoading(false);
      });
    return () => ac.abort();
  }, [selectedId]); // eslint-disable-line react-hooks/exhaustive-deps

  const fmtDate = (d) =>
    new Intl.DateTimeFormat(ar ? 'ar-OM' : 'en-GB',
      { day: 'numeric', month: 'short', year: '2-digit' }).format(d);
  const fmtTime = (d) =>
    new Intl.DateTimeFormat(ar ? 'ar-OM' : 'en-GB',
      { hour: '2-digit', minute: '2-digit', hour12: false }).format(d);

  return (
    <div dir={dir} className="px-6 sm:px-10 lg:px-16 py-12 max-w-[1480px] mx-auto">
      {/* ── HERO ─────────────────────────────────────────────────────── */}
      <header className="flex items-end justify-between gap-8 flex-wrap mb-10">
        <div className="max-w-[860px]">
          <AppEyebrow num="08" en="PREDICTIVE FORECAST" ar="خريطة التنبؤ" />
          <h1 className={`mt-5 ${display} text-[56px] sm:text-[68px] leading-[1.04] tracking-tight text-ink-100`}
              style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
            {ar ? 'قبل أن يُبلَّغ.' : 'Before it is reported.'}
            <span className={`block text-ember-400 italic ${ar ? '' : 'mt-1'}`}>
              {ar ? 'نتنبّأ. لا ننتظر.' : 'We predict. We do not wait.'}
            </span>
          </h1>
          <p className={`mt-5 max-w-[640px] text-[15px] ${ar ? 'leading-[1.95]' : 'leading-[1.65]'} text-ink-300`}>
            {ar
              ? 'يجمع المحرّك إشارات الـ CERT، النطاقات الاحتيالية النشطة، الإيقاعات الأسبوعيّة، وضغط نهاية الشهر، ليُقدِّر شدّة الخطر في كلّ محافظة عُمانيّة خلال السبعة أيّام القادمة. كل تنبؤ يأتي مع المحرّكات التي صنعَته — لا صندوق أسود.'
              : 'The engine fuses CERT-Oman pulses, live deceptive domains, weekly rhythms, and payday pressure to score every governorate over the next seven days. Each prediction shows the drivers that produced it — no black box.'}
          </p>
        </div>
        <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/65 text-right">
          <FeedStatus status={feedStatus} error={feedError} signals={signals}
                      onRefresh={refreshSignals} pick={pick} />
          <div className="tnum text-ink-100 mt-2">{fmtDate(now)} · {fmtTime(now)}</div>
          <div className="mt-1 text-ember-500/55">{pick('AS OF', 'حتى')}</div>
        </div>
      </header>

      {/* ── KPI strip ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-ember-500/15 mb-12">
        <Kpi label={pick('NATIONAL RISK', 'الخطر الوطني')}
             value={`${rollup.nationalRisk}/100`}
             sub={pick(riskBand(rollup.nationalRisk).en, riskBand(rollup.nationalRisk).ar)}
             tone={riskBand(rollup.nationalRisk).tone} />
        <Kpi label={pick('GOVERNORATES ON WATCH', 'محافظات تحت الرقابة')}
             value={`${rollup.watchCount}/${forecast.length}`}
             sub={pick(`${rollup.coveragePct}% coverage`, `${rollup.coveragePct}٪ من الأراضي`)} />
        <Kpi label={pick('DOMINANT OFFENCE', 'الجريمة المهيمنة')}
             value={pick(rollup.dominantCrime.en, rollup.dominantCrime.ar)}
             sub={pick('next 7 days', 'الأيّام السبعة القادمة')}
             small />
        <Kpi label={pick('AVG CONFIDENCE', 'متوسط الثقة')}
             value={`${rollup.avgConfidence}%`}
             sub={pick('per-governorate model', 'لكل محافظة')} />
      </div>

      {/* ── MAP + DETAIL ─────────────────────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-ember-500/15 mb-12">
        {/* Map */}
        <div className="lg:col-span-7 bg-ink-900 p-6 sm:p-8">
          <div className="flex items-baseline justify-between mb-5">
            <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/65">
              <span className="text-ember-400">MAP</span> · {pick('SULTANATE OF OMAN · 11 GOVERNORATES', 'سلطنة عُمان · ١١ محافظة')}
            </span>
            <span className="font-mono text-[10px] tracking-[0.22em] text-ember-500/45">
              {pick('CHOROPLETH · 7-DAY WINDOW', 'تدرّج لوني · نافذة ٧ أيّام')}
            </span>
          </div>

          <MapboxOmanMap
            forecast={forecast}
            selectedId={selectedId}
            onSelect={setSelectedId}
            ar={ar}
          />

          {/* heat legend */}
          <div className="mt-5 flex flex-wrap items-center gap-3 font-mono text-[9.5px] tracking-[0.22em] uppercase text-ember-500/70">
            <span>{pick('LOW', 'منخفض')}</span>
            <div className="flex flex-1 max-w-[480px] h-2.5">
              {[10, 25, 40, 55, 70, 82, 92].map((v, i) => (
                <div key={i} className="flex-1" style={{ background: heatColor(v) }} />
              ))}
            </div>
            <span>{pick('CRITICAL', 'حرج')}</span>
            <span className="ml-auto text-ember-500/45 tnum">0 — 100</span>
          </div>
        </div>

        {/* Detail rail */}
        <div className="lg:col-span-5 bg-ink-900 p-6 sm:p-8">
          <RegionDetail forecast={selected} ar={ar} pick={pick} display={display} />
        </div>
      </section>

      {/* ── BRIEFING + WATCH LIST ──────────────────────────── */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-px bg-ember-500/15 mb-12">
        <div className="lg:col-span-8 bg-ink-900 p-6 sm:p-8">
          <Briefing
            briefing={briefing}
            loading={loading}
            error={error}
            forecast={selected}
            ar={ar} pick={pick} display={display}
          />
        </div>
        <div className="lg:col-span-4 bg-ink-900 p-6 sm:p-8">
          <WatchList
            forecast={forecast}
            selectedId={selectedId}
            onSelect={setSelectedId}
            ar={ar} pick={pick}
          />
        </div>
      </section>

      {/* ── 30-DAY FORWARD STRIP ─────────────────────────── */}
      <section className="bg-ink-900 border-t border-ember-500/15 pt-8 pb-2">
        <div className="flex items-baseline justify-between mb-5">
          <AppEyebrow num="09" en="30-DAY FORWARD CURVE" ar="منحنى الثلاثين يومًا" />
          <span className="font-mono text-[10px] tracking-[0.22em] text-ember-500/45">
            {pick('PER CRIME TYPE', 'لكلّ نوع جريمة')}
          </span>
        </div>
        <ForwardStrip strip={strip} ar={ar} pick={pick} />
      </section>

      {/* methodology footer */}
      <section className="mt-14 border-t border-ember-500/15 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[1080px]">
          <Method title_en="Inputs" title_ar="المُدخلات">
            {pick(
              'Historical 90-day intake, CERT-Oman advisories, live deceptive-domain registry, payday pressure, hour-of-day periodicity.',
              'بلاغات تسعين يومًا، تحذيرات سيرت عُمان، سجلّ النطاقات الاحتياليّة الحيّ، ضغط نهاية الشهر، نمط الساعة.')}
          </Method>
          <Method title_en="Method" title_ar="المنهجيّة">
            {pick(
              'Weighted linear combination, transparent driver weights exposed in the briefing. Re-scored every 24 hours.',
              'تركيبة خطّيّة موزونة، تُعرض أوزان المحرّكات في الإحاطة. يُعاد التقدير كل 24 ساعة.')}
          </Method>
          <Method title_en="Limits" title_ar="الحدود">
            {pick(
              'Forecast quality declines for governorates with fewer than 25 historical cases. CERT pulses arrive irregularly.',
              'تضعف الدقّة في المحافظات التي تقلّ بياناتها التاريخية عن 25 قضيّة. تَرِد تحذيرات سيرت بنمط غير منتظم.')}
          </Method>
        </div>
        <p className="mt-8 max-w-[760px] text-[12.5px] text-ink-300/80 leading-[1.7]">
          {pick(
            'Predictive policing supplements — never replaces — investigator judgement. Civil-rights review is mandatory before any operational deployment of these forecasts.',
            'يكمّل التنبؤ الجنائي اجتهاد المحقّق ولا يحلّ محلّه. تخضع أيّ عمليّة ميدانيّة مبنيّة على هذه التنبؤات لمراجعة حقوقيّة إلزاميّة قبل التنفيذ.')}
        </p>
      </section>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════ */
/* SUBCOMPONENTS                                                      */
/* ════════════════════════════════════════════════════════════════ */

function Kpi({ label, value, sub, tone, small }) {
  const color = tone === 'seal' ? 'text-seal-500'
    : tone === 'ember' ? 'text-ember-300'
    : 'text-ink-100';
  return (
    <div className="bg-ink-900 px-6 py-5">
      <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/65 mb-2">{label}</div>
      <div className={`tnum ${small ? 'text-[20px]' : 'text-[28px]'} leading-none font-display ${color} truncate`}>
        {value}
      </div>
      {sub && (
        <div className="mt-2 font-mono text-[10px] tracking-[0.22em] uppercase text-ember-500/55">{sub}</div>
      )}
    </div>
  );
}

/* ── Live-feed status badge ─────────────────────────────────── */
function FeedStatus({ status, error, signals, onRefresh, pick }) {
  const dot =
    status === 'live'    ? 'bg-ember-300'
    : status === 'loading' ? 'bg-ember-400 animate-pulse'
    : status === 'error' ? 'bg-seal-500'
    :                       'bg-ember-500/40';
  const label =
    status === 'live'    ? pick('LIVE FEED', 'بث مباشر')
    : status === 'loading' ? pick('FETCHING…', 'جاري السحب…')
    : status === 'error' ? pick('FEED ERROR', 'خطأ في البث')
    :                       pick('STAND-BY', 'جاهز');
  const fetched = signals?.fetchedAt ? new Date(signals.fetchedAt) : null;
  return (
    <button onClick={onRefresh}
      className="group flex items-center gap-2 ml-auto hover:text-ember-300 transition-colors"
      title={error || ''}>
      <span className={`inline-block w-2 h-2 ${dot}`} />
      <span className="text-ember-300">{label}</span>
      {signals && (
        <span className="text-ember-500/55 ml-2 normal-case tracking-tight">
          {pick('phish', 'تصيّد')} <span className="tnum text-ember-300">{signals.sources?.phishingDb || 0}</span>
          {' · '}URLhaus <span className="tnum text-ember-300">{signals.sources?.urlhaus || 0}</span>
          {' · '}CVE <span className="tnum text-ember-300">{signals.sources?.circlCve || 0}</span>
        </span>
      )}
      {fetched && (
        <span className="text-ember-500/45 ml-2 tnum">
          {pick('LAST', 'آخر')} {new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }).format(fetched)}
        </span>
      )}
      <span className="text-ember-500/40 ml-2 group-hover:text-ember-300">↻</span>
    </button>
  );
}

/* ── Mapbox map (real Oman governorate boundaries) ─────────── */
function MapboxOmanMap({ forecast, selectedId, onSelect, ar }) {
  const containerRef = useRef(null);
  const mapRef       = useRef(null);
  const geoRef       = useRef(null);          // raw geoBoundaries FeatureCollection
  const readyRef     = useRef(false);
  const [error, setError] = useState(null);

  /* Mount once */
  useEffect(() => {
    if (!mapboxgl.accessToken) { setError('Missing VITE_MAPBOX_TOKEN'); return; }
    if (mapRef.current) return;

    const map = new mapboxgl.Map({
      container: containerRef.current,
      style: 'mapbox://styles/mapbox/dark-v11',
      center: [56.2, 21.1],
      zoom: 5.15,
      attributionControl: true,
      cooperativeGestures: false,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl({ showCompass: true, visualizePitch: false }), 'top-right');
    map.addControl(new mapboxgl.ScaleControl({ unit: 'metric' }), 'bottom-left');

    map.on('load', async () => {
      try {
        const res = await fetch(OMAN_GEOJSON_URL);
        if (!res.ok) throw new Error(`GeoJSON ${res.status}`);
        const geo = await res.json();
        geoRef.current = geo;

        const fc = decorateFC(geo, forecast);
        map.addSource('govs', { type: 'geojson', data: fc, promoteId: 'govId' });

        map.addLayer({
          id: 'govs-fill',
          type: 'fill',
          source: 'govs',
          paint: {
            'fill-color': [
              'interpolate', ['linear'], ['coalesce', ['get', 'risk'], 0],
              0,   '#d4c89a',
              30,  '#d2b178',
              55,  '#c8884a',
              75,  '#b9612d',
              100, '#ad4422',
            ],
            'fill-opacity': [
              'case',
              ['boolean', ['feature-state', 'selected'], false], 0.92,
              ['boolean', ['feature-state', 'hover'], false],    0.85,
              0.72,
            ],
          },
        });

        map.addLayer({
          id: 'govs-line',
          type: 'line',
          source: 'govs',
          paint: {
            'line-color': [
              'case',
              ['boolean', ['feature-state', 'selected'], false], '#f5e6c4',
              '#1a1208',
            ],
            'line-width': [
              'case',
              ['boolean', ['feature-state', 'selected'], false], 2.4,
              0.8,
            ],
          },
        });

        map.addLayer({
          id: 'govs-label',
          type: 'symbol',
          source: 'govs',
          layout: {
            'text-field': [
              'format',
              ['coalesce', ['get', 'displayName'], ['get', 'shapeName'], ''], { 'font-scale': 1.0 },
              '\n', {},
              ['concat', ['to-string', ['coalesce', ['get', 'risk'], 0]], '/100'],
              { 'font-scale': 0.85, 'text-color': '#f5d28a' },
            ],
            'text-size': 12,
            'text-font': ['DIN Pro Medium', 'Arial Unicode MS Bold'],
            'text-allow-overlap': false,
            'text-anchor': 'center',
            'text-justify': 'center',
          },
          paint: {
            'text-color':       '#f5e6c4',
            'text-halo-color':  '#0a0905',
            'text-halo-width':  1.6,
            'text-halo-blur':   0.6,
          },
        });

        let hoverId = null;
        map.on('mousemove', 'govs-fill', (e) => {
          map.getCanvas().style.cursor = 'pointer';
          if (e.features.length === 0) return;
          if (hoverId !== null) map.setFeatureState({ source: 'govs', id: hoverId }, { hover: false });
          hoverId = e.features[0].id;
          if (hoverId !== null && hoverId !== undefined) {
            map.setFeatureState({ source: 'govs', id: hoverId }, { hover: true });
          }
        });
        map.on('mouseleave', 'govs-fill', () => {
          map.getCanvas().style.cursor = '';
          if (hoverId !== null) map.setFeatureState({ source: 'govs', id: hoverId }, { hover: false });
          hoverId = null;
        });
        map.on('click', 'govs-fill', (e) => {
          const f = e.features?.[0];
          const id = f?.properties?.govId;
          if (id) onSelect(id);
        });

        readyRef.current = true;
        applySelection(map, selectedId);
      } catch (e) {
        setError(e.message || 'map load failed');
      }
    });

    return () => {
      readyRef.current = false;
      try { map.remove(); } catch { /* noop */ }
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Update risk data when forecast changes */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current || !geoRef.current) return;
    const src = map.getSource('govs');
    if (!src) return;
    src.setData(decorateFC(geoRef.current, forecast, ar));
  }, [forecast, ar]);

  /* Update selection feature-state + fly */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    applySelection(map, selectedId);
    /* fly to selected centroid */
    const f = forecast.find((x) => x.id === selectedId);
    if (f && f.centroid) {
      map.flyTo({ center: f.centroid, zoom: 6.6, speed: 0.9, curve: 1.4 });
    }
  }, [selectedId, forecast]);

  return (
    <div className="relative">
      <div ref={containerRef}
           className="w-full h-[560px] bg-ink-900 border border-ember-500/15"
           dir="ltr" /* mapbox controls always LTR */ />
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-ink-900/80 font-mono text-[12px] text-seal-500 p-4 text-center">
          MAP UNAVAILABLE — {error}
        </div>
      )}
    </div>
  );
}

/* attach our risk per feature; fall back to id=null for unmatched shapes */
function decorateFC(geo, forecast, ar = false) {
  const fmap = new Map(forecast.map((f) => [f.id, f]));
  return {
    type: 'FeatureCollection',
    features: geo.features.map((ft, i) => {
      const name = ft.properties?.shapeName || ft.properties?.shapeName_en || ft.properties?.name || '';
      const id = matchGovId(name);
      const f = id ? fmap.get(id) : null;
      const displayName = f ? (ar ? f.name_ar : f.name_en) : name;
      return {
        ...ft,
        id: i + 1,
        properties: {
          ...ft.properties,
          govId: id,
          displayName,
          risk: f ? f.risk : 0,
          confidence: f ? f.confidence : 0,
        },
      };
    }),
  };
}

function applySelection(map, selectedId) {
  if (!map.getSource('govs')) return;
  /* clear prior */
  const fs = map.querySourceFeatures('govs');
  fs.forEach((f) => {
    if (f.id != null) map.setFeatureState({ source: 'govs', id: f.id }, { selected: false });
  });
  /* set current */
  const target = fs.find((f) => f.properties?.govId === selectedId);
  if (target && target.id != null) {
    map.setFeatureState({ source: 'govs', id: target.id }, { selected: true });
  }
}

/* heat scale used by gauges + watch list bars (independent of the map paint) */
function heatColor(risk) {
  const t = Math.max(0, Math.min(1, risk / 100));
  const hue = 78 - t * 50;
  const chroma = 0.06 + t * 0.18;
  const light = 0.78 - t * 0.20;
  return `oklch(${light.toFixed(3)} ${chroma.toFixed(3)} ${hue.toFixed(1)})`;
}

/* ── Region detail ─────────────────────────────────────────────── */
function RegionDetail({ forecast, ar, pick, display }) {
  const band = riskBand(forecast.risk);
  const cband = confidenceBand(forecast.confidence);
  const tone = band.tone === 'seal' ? 'text-seal-500' : 'text-ember-300';
  return (
    <div>
      <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-500/65 mb-3">
        {pick('SELECTED REGION', 'المنطقة المحدّدة')}
      </div>
      <h2 className={`${display} text-[34px] leading-[1.05] tracking-tight text-ink-100 mb-1`}
          style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
        {ar ? forecast.name_ar : forecast.name_en}
      </h2>
      <div className="font-mono text-[11px] tracking-[0.22em] uppercase text-ember-500/55">
        ID · {forecast.id} <span className="mx-2 text-ember-500/30">|</span>
        POP · <span className="tnum text-ink-300">{forecast.population.toLocaleString('en-US')}</span>
      </div>

      {/* risk + confidence bars */}
      <div className="mt-7 grid grid-cols-2 gap-5">
        <div>
          <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/65 mb-2">
            {pick('RISK SCORE · 7-DAY', 'الخطر · ٧ أيّام')}
          </div>
          <div className={`flex items-baseline gap-2 ${tone}`}>
            <span className="tnum text-[44px] leading-none font-display">{forecast.risk}</span>
            <span className="font-mono text-[11px] tracking-[0.22em]">/ 100</span>
          </div>
          <div className="mt-2 h-[3px] bg-ember-500/12 relative overflow-hidden">
            <motion.div className="absolute inset-y-0 left-0"
              style={{ background: heatColor(forecast.risk) }}
              initial={{ width: 0 }}
              animate={{ width: `${forecast.risk}%` }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
          </div>
          <div className={`mt-2 font-mono text-[10px] tracking-[0.28em] uppercase ${tone}`}>
            {pick(band.en, band.ar)}
          </div>
        </div>
        <div>
          <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/65 mb-2">
            {pick('CONFIDENCE', 'الثقة')}
          </div>
          <div className="flex items-baseline gap-2 text-ink-100">
            <span className="tnum text-[44px] leading-none font-display">{Math.round(forecast.confidence * 100)}</span>
            <span className="font-mono text-[11px] tracking-[0.22em] text-ember-500/65">%</span>
          </div>
          <div className="mt-2 h-[3px] bg-ember-500/12 relative overflow-hidden">
            <motion.div className="absolute inset-y-0 left-0 bg-ember-400"
              initial={{ width: 0 }}
              animate={{ width: `${forecast.confidence * 100}%` }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} />
          </div>
          <div className="mt-2 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-300">
            {pick(cband.en, cband.ar)}
          </div>
        </div>
      </div>

      {/* predicted offence */}
      <div className="mt-8 border-t border-ember-500/15 pt-5">
        <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/65 mb-2">
          {pick('PREDICTED OFFENCE', 'الجريمة المتوقّعة')}
        </div>
        <div className={`${display} text-[22px] leading-tight text-ink-100`}
             style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
          {ar ? forecast.top.ar : forecast.top.en}
        </div>
        <div className="mt-1 font-mono text-[11px] tracking-[0.22em] uppercase text-ember-400">
          {forecast.article.decree_id.replace(/^RD-/, 'RD ').replace(/-/g, '/')} · {pick('ART.', 'م.')} {forecast.article.id}
        </div>
        {forecast.second && (
          <div className="mt-3 text-[12px] text-ink-300">
            <span className="font-mono text-[9.5px] tracking-[0.22em] uppercase text-ember-500/55 mr-2">
              {pick('ALSO LIKELY', 'محتمَل أيضًا')}
            </span>
            {ar ? forecast.second.ar : forecast.second.en}
          </div>
        )}
      </div>

      {/* drivers */}
      <div className="mt-7 border-t border-ember-500/15 pt-5">
        <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/65 mb-3">
          {pick('TOP DRIVERS', 'محرّكات التقدير')}
        </div>
        <ul className="space-y-3">
          {forecast.drivers.map((d, i) => {
            const max = forecast.drivers[0].w;
            const pctW = Math.max(0.06, d.w / max);
            return (
              <li key={i} className="grid grid-cols-[14px_1fr_44px] items-center gap-3">
                <span className="font-mono tnum text-[10px] text-ember-400">{i + 1}</span>
                <div>
                  <div className="text-[12.5px] text-ink-100"
                       style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
                    {ar ? d.ar : d.en}
                  </div>
                  <div className="mt-1 h-[2px] bg-ember-500/12 relative overflow-hidden">
                    <motion.div className="absolute inset-y-0 left-0 bg-ember-400/85"
                      initial={{ width: 0 }} animate={{ width: `${pctW * 100}%` }}
                      transition={{ duration: 0.7, delay: 0.1 + i * 0.06 }} />
                  </div>
                </div>
                <span className="font-mono tnum text-[11px] text-ember-300 text-right">
                  {(d.w * 100).toFixed(0)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>

      {/* CERT + Domains */}
      {(forecast.pulses.length > 0 || forecast.domains.length > 0) && (
        <div className="mt-7 border-t border-ember-500/15 pt-5 grid grid-cols-1 gap-4">
          {forecast.pulses.length > 0 && (
            <div>
              <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/65 mb-2">
                {pick('CERT-OMAN PULSES', 'تحذيرات سيرت عُمان')}
              </div>
              <ul className="space-y-2">
                {forecast.pulses.map((p) => (
                  <li key={p.id} className="text-[12px] text-ink-300">
                    <span className="font-mono tnum text-[10.5px] text-ember-400 mr-2">{p.id}</span>
                    <span style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
                      {ar ? p.ar : p.en}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {forecast.domains.length > 0 && (
            <div>
              <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/65 mb-2">
                {pick('LIVE DECEPTIVE DOMAINS', 'نطاقات احتياليّة نشطة')}
              </div>
              <ul className="space-y-1.5">
                {forecast.domains.map((d) => (
                  <li key={d.domain} className="grid grid-cols-[1fr_60px] items-center text-[12px]">
                    <span className="font-mono tnum text-ink-100 truncate">{d.domain}</span>
                    <span className={`font-mono text-[9.5px] tracking-[0.22em] uppercase text-right ${
                      d.severity >= 0.85 ? 'text-seal-500' : d.severity >= 0.7 ? 'text-ember-300' : 'text-ember-500/65'
                    }`}>
                      {(d.severity * 100).toFixed(0)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Briefing (ZenMux narrative) ─────────────────────────────── */
function Briefing({ briefing, loading, error, forecast, ar, pick, display }) {
  return (
    <div>
      <div className="flex items-baseline justify-between mb-5 flex-wrap gap-2">
        <AppEyebrow num="03" en="INTELLIGENCE BRIEFING" ar="إحاطة استخباراتيّة" />
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-ember-500/45">
          {pick('CLAUDE SONNET 4.5 · ZENMUX', 'كلود سونيت 4.5 · زن مكس')}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div key="load" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="py-10">
            <div className="flex items-baseline gap-3 mb-4 font-mono text-[10px] tracking-[0.28em] uppercase text-ember-400">
              <span className="inline-block w-2 h-2 bg-ember-400 animate-pulse" />
              {pick('GENERATING BRIEFING…', 'يجري إعداد الإحاطة…')}
            </div>
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <motion.div key={i} className="h-3 bg-ember-500/8"
                  animate={{ opacity: [0.4, 0.8, 0.4] }}
                  transition={{ duration: 1.4, delay: i * 0.15, repeat: Infinity }}
                  style={{ width: `${85 - i * 10}%` }} />
              ))}
            </div>
          </motion.div>
        ) : error ? (
          <motion.div key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="py-6 font-mono text-[12px] text-seal-500">{error}</motion.div>
        ) : briefing ? (
          <motion.div key={`b-${forecast.id}`}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
            {briefing.degraded && (
              <div className="mb-5 border-l-0 pl-0">
                <div className="font-mono text-[10px] tracking-[0.22em] uppercase text-ember-300 mb-1">
                  ⚠ {pick('DEGRADED MODE · LOCAL HEURISTIC', 'وضع مُخفَّض · تحليل محليّ')}
                </div>
                <div className="font-mono text-[11px] text-ember-500/65">
                  {ar ? briefing.degraded_reason_ar : briefing.degraded_reason_en}
                </div>
              </div>
            )}

            <h3 className={`${display} text-[26px] leading-[1.2] text-ink-100 mb-4`}
                style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
              {ar ? briefing.headline_ar : briefing.headline_en}
            </h3>

            <div className={`text-[14px] ${ar ? 'leading-[2]' : 'leading-[1.8]'} text-ink-100 space-y-4`}
                 style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
              {(ar ? briefing.narrative_ar : briefing.narrative_en).split(/\n\n+/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-ember-500/15 mt-7">
              <div className="bg-ink-900 p-5">
                <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/65 mb-3">
                  {pick('PREVENTIVE ACTIONS', 'إجراءات وقائيّة')}
                </div>
                <ul className="space-y-2">
                  {briefing.preventive_actions.map((a, i) => (
                    <li key={i} className="grid grid-cols-[14px_1fr] gap-2 text-[12.5px]">
                      <span className="font-mono tnum text-[10px] text-ember-400">{String(i + 1).padStart(2, '0')}</span>
                      <span className="text-ink-100"
                            style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
                        {ar ? a.ar : a.en}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-ink-900 p-5">
                <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/65 mb-3">
                  {pick('WATCH FOR · NEXT 7 DAYS', 'راقب · ٧ أيّام')}
                </div>
                <ul className="space-y-2">
                  {briefing.watch_items.map((a, i) => (
                    <li key={i} className="grid grid-cols-[14px_1fr] gap-2 text-[12.5px]">
                      <span className="font-mono text-[10px] text-ember-400">▸</span>
                      <span className="text-ink-100"
                            style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
                        {ar ? a.ar : a.en}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {briefing.caveats.length > 0 && (
              <div className="mt-5 pt-5 border-t border-ember-500/15">
                <div className="font-mono text-[9.5px] tracking-[0.28em] uppercase text-ember-500/55 mb-2">
                  {pick('LIMITATIONS', 'قيود')}
                </div>
                <ul className="space-y-1.5 text-[12px] text-ink-300">
                  {briefing.caveats.map((c, i) => (
                    <li key={i}
                        style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
                      — {ar ? c.ar : c.en}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

/* ── Watch list ──────────────────────────────────────────────── */
function WatchList({ forecast, selectedId, onSelect, ar, pick }) {
  return (
    <div>
      <AppEyebrow num="04" en="NATIONAL WATCH" ar="القائمة الوطنية" />
      <div className="mt-5 font-mono text-[10px] tracking-[0.22em] uppercase text-ember-500/55 mb-3">
        {pick('RANKED · 7-DAY WINDOW', 'مرتّبة · نافذة ٧ أيّام')}
      </div>
      <ul className="divide-y divide-ember-500/10">
        {forecast.slice(0, 11).map((f, i) => {
          const active = f.id === selectedId;
          const tone = f.risk >= 75 ? 'text-seal-500' : f.risk >= 55 ? 'text-ember-300' : 'text-ink-100';
          return (
            <li key={f.id}>
              <button
                onClick={() => onSelect(f.id)}
                className={`w-full grid grid-cols-[24px_1fr_60px_44px] items-center gap-3 py-3 text-left transition-colors ${
                  active ? 'bg-ember-500/8' : 'hover:bg-ember-500/5'
                }`}>
                <span className={`font-mono tnum text-[11px] ${active ? 'text-ember-300' : 'text-ember-500/55'}`}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className={`text-[13px] truncate ${active ? 'text-ink-100' : 'text-ink-100/85'}`}
                       style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
                    {ar ? f.name_ar : f.name_en}
                  </div>
                  <div className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-ember-500/55 mt-0.5 truncate">
                    {ar ? f.top.ar : f.top.en}
                  </div>
                </div>
                <div className="h-[2px] bg-ember-500/12 relative overflow-hidden">
                  <motion.div className="absolute inset-y-0 left-0"
                    style={{ background: heatColor(f.risk) }}
                    initial={{ width: 0 }} animate={{ width: `${f.risk}%` }}
                    transition={{ duration: 0.6, delay: 0.05 * i }} />
                </div>
                <span className={`font-mono tnum text-[12px] text-right ${tone}`}>{f.risk}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ── 30-day forward strip (multi-line area) ────────────────── */
function ForwardStrip({ strip, ar, pick }) {
  const W = 1280, H = 220, P = { t: 16, r: 12, b: 30, l: 30 };
  const innerW = W - P.l - P.r, innerH = H - P.t - P.b;
  const max = Math.max(...strip.map((d) => d.total));
  const step = innerW / (strip.length - 1);
  const yFor = (v) => P.t + innerH - (v / max) * innerH;

  const series = [
    { id: 'fraud',         en: 'Fraud',        ar: 'احتيال',     color: 'oklch(0.72 0.18 55)' },
    { id: 'impersonation', en: 'Impersonation',ar: 'انتحال',     color: 'oklch(0.86 0.10 60)' },
    { id: 'extortion',     en: 'Extortion',    ar: 'ابتزاز',      color: 'oklch(0.55 0.20 30)' },
    { id: 'pdpl',          en: 'PDPL Breach',  ar: 'بيانات شخصية', color: 'oklch(0.62 0.020 70)' },
    { id: 'takeover',      en: 'Takeover',     ar: 'استيلاء',      color: 'oklch(0.52 0.18 36)' },
  ];

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {/* y grid */}
        {[0, max / 2, max].map((tv, i) => {
          const y = yFor(tv);
          return (
            <g key={i}>
              <line x1={P.l} x2={W - P.r} y1={y} y2={y} stroke="oklch(0.72 0.18 55 / 0.08)" />
              <text x={P.l - 6} y={y + 3} textAnchor="end"
                    fontFamily="ui-monospace, SFMono-Regular" fontSize="9.5"
                    fill="oklch(0.72 0.18 55 / 0.5)">{Math.round(tv)}</text>
            </g>
          );
        })}
        {/* x ticks every 5 days */}
        {strip.map((d, i) => {
          if (i % 5 !== 0) return null;
          const x = P.l + i * step;
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={P.t + innerH} y2={P.t + innerH + 4}
                    stroke="oklch(0.72 0.18 55 / 0.4)" />
              <text x={x} y={H - 12} textAnchor="middle"
                    fontFamily="ui-monospace, SFMono-Regular" fontSize="9.5"
                    fill="oklch(0.72 0.18 55 / 0.55)">
                {new Intl.DateTimeFormat(ar ? 'ar-OM' : 'en-GB', { day: '2-digit', month: 'short' }).format(d.date)}
              </text>
            </g>
          );
        })}
        {/* lines */}
        {series.map((s, si) => {
          const path = strip.map((d, i) => {
            const x = P.l + i * step;
            const y = yFor(d[s.id]);
            return `${i === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`;
          }).join(' ');
          return (
            <motion.path key={s.id} d={path} fill="none" stroke={s.color} strokeWidth="1.6"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, delay: 0.1 + si * 0.08, ease: [0.16, 1, 0.3, 1] }} />
          );
        })}
        {/* "today" marker at index 0 */}
        <line x1={P.l} x2={P.l} y1={P.t} y2={P.t + innerH}
              stroke="oklch(0.86 0.10 60 / 0.6)" strokeDasharray="3 3" />
        <text x={P.l + 4} y={P.t + 12} fontFamily="ui-monospace, SFMono-Regular" fontSize="10"
              letterSpacing="2" fill="oklch(0.86 0.10 60)">{(ar ? 'اليوم' : 'TODAY').toUpperCase()}</text>
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-5 font-mono text-[10px] tracking-[0.22em] uppercase text-ember-500/65">
        {series.map((s) => (
          <span key={s.id} className="flex items-center gap-2">
            <span className="block w-3 h-[2px]" style={{ background: s.color }} />
            {ar ? s.ar : s.en}
          </span>
        ))}
      </div>
    </div>
  );
}

function Method({ title_en, title_ar, children }) {
  const { lang } = usePrefs();
  const ar = lang === 'ar';
  return (
    <div>
      <div className="font-mono text-[10px] tracking-[0.28em] uppercase text-ember-400 mb-2">
        {ar ? title_ar : title_en}
      </div>
      <p className={`text-[13px] ${ar ? 'leading-[1.95]' : 'leading-[1.65]'} text-ink-300`}
         style={ar ? { fontFamily: 'var(--font-display-ar), Amiri, serif' } : undefined}>
        {children}
      </p>
    </div>
  );
}
