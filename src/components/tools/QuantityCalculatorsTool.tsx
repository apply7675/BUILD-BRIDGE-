import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  Download,
  FileSpreadsheet,
  Printer,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TOOLS_TRANSLATIONS } from '../../i18n/toolsTranslations';
import {
  downloadCsv,
  downloadJson,
  formatINR,
  triggerBrowserPrint,
} from '../../utils/toolExportHelpers';

type CalcId =
  | 'room'
  | 'paint'
  | 'tiles'
  | 'concrete'
  | 'bricks'
  | 'plaster'
  | 'woodwork'
  | 'lighting'
  | 'mep_checklist';

const CALC_TABS: Array<{ id: CalcId; hi: string; en: string }> = [
  { id: 'room', hi: '1. कमरा व दीवार क्षेत्रफल', en: '1. Room & Wall Area' },
  { id: 'paint', hi: '2. पेंट व प्राइमर', en: '2. Paint & Primer' },
  { id: 'tiles', hi: '3. टाइल्स व फ़्लोरिंग', en: '3. Tiles & Flooring' },
  { id: 'concrete', hi: '4. कंक्रीट मात्रा', en: '4. Concrete Volume' },
  { id: 'bricks', hi: '5. ईंट/ब्लॉक व मोर्टार', en: '5. Bricks & Mortar' },
  { id: 'plaster', hi: '6. प्लास्टर', en: '6. Plaster' },
  { id: 'woodwork', hi: '7. वुडवर्क / फर्नीचर', en: '7. Wood / Furniture' },
  { id: 'lighting', hi: '8. लाइटिंग व लोड', en: '8. Lighting Aid' },
  { id: 'mep_checklist', hi: '9. इलेक्ट्रिकल / प्लंबिंग सूची', en: '9. Electrical / Plumbing' },
];

export const QuantityCalculatorsTool: React.FC = () => {
  const { lang } = useApp();
  const tt = TOOLS_TRANSLATIONS[lang];

  const [activeCalc, setActiveCalc] = useState<CalcId>('room');
  const [unitSys, setUnitSys] = useState<'ft' | 'm'>('ft');

  // Quick Unit Converter state
  const [convValue, setConvValue] = useState<number>(100);
  const [convType, setConvType] = useState<'ft_to_m' | 'm_to_ft' | 'sqft_to_sqm' | 'sqm_to_sqft'>(
    'sqft_to_sqm',
  );

  // 1. Room & Wall Area
  const [roomL, setRoomL] = useState(14);
  const [roomW, setRoomW] = useState(12);
  const [roomH, setRoomH] = useState(10);
  const [doorCount, setDoorCount] = useState(1);
  const [doorArea, setDoorArea] = useState(21); // 3x7 ft
  const [winCount, setWinCount] = useState(2);
  const [winArea, setWinArea] = useState(16); // 4x4 ft
  const [includeCeiling, setIncludeCeiling] = useState(true);

  // 2. Paint & Primer
  const [paintAreaSqFt, setPaintAreaSqFt] = useState(650);
  const [paintCoats, setPaintCoats] = useState(2);
  const [paintCoverage, setPaintCoverage] = useState(130); // sq ft per L per coat
  const [primerCoverage, setPrimerCoverage] = useState(150);
  const [puttyCoverage, setPuttyCoverage] = useState(14); // sq ft per kg (2 coats)
  const [paintRatePerL, setPaintRatePerL] = useState(0);

  // 3. Tiles & Flooring
  const [floorL, setFloorL] = useState(14);
  const [floorW, setFloorW] = useState(12);
  const [tileLenFt, setTileLenFt] = useState(2);
  const [tileWidFt, setTileWidFt] = useState(2);
  const [tilesPerBox, setTilesPerBox] = useState(4);
  const [tileWastagePct, setTileWastagePct] = useState(10);
  const [tileRateSqFt, setTileRateSqFt] = useState(0);

  // 4. Concrete
  const [concL, setConcL] = useState(20);
  const [concW, setConcW] = useState(15);
  const [concThickIn, setConcThickIn] = useState(5); // inches
  const [concGrade, setConcGrade] = useState<'1:2:4' | '1:1.5:3' | '1:3:6'>('1:1.5:3');
  const [concDryFactor, setConcDryFactor] = useState(1.54);
  const [cementBagRate, setCementBagRate] = useState(0);

  // 5. Bricks / Blocks
  const [wallLen, setWallLen] = useState(20);
  const [wallHt, setWallHt] = useState(10);
  const [wallThickIn, setWallThickIn] = useState(9); // 9 inch or 4.5 inch
  const [brickOpeningPct, setBrickOpeningPct] = useState(10);
  const [brickRateEach, setBrickRateEach] = useState(0);

  // 6. Plaster
  const [plastAreaSqFt, setPlastAreaSqFt] = useState(400);
  const [plastThickMm, setPlastThickMm] = useState(12);
  const [plastRatio, setPlastRatio] = useState<4 | 5 | 6>(5); // 1:4, 1:5, 1:6
  const [plastDryFactor, setPlastDryFactor] = useState(1.33);

  // 7. Woodwork / Furniture
  const [cabWidthFt, setCabWidthFt] = useState(7);
  const [cabHeightFt, setCabHeightFt] = useState(7);
  const [cabDepthFt, setCabDepthFt] = useState(2);
  const [shelfCount, setShelfCount] = useState(4);
  const [plyWastePct, setPlyWastePct] = useState(12);
  const [plySheetRate, setPlySheetRate] = useState(0);

  // 8. Lighting
  const [lightRoomL, setLightRoomL] = useState(16);
  const [lightRoomW, setLightRoomW] = useState(12);
  const [wattsPerSqFt, setWattsPerSqFt] = useState(1.2);
  const [fixtureWatt, setFixtureWatt] = useState(12);

  // 9. Electrical / Plumbing approx checklist
  const [roomsCount, setRoomsCount] = useState(3);
  const [bathsCount, setBathsCount] = useState(2);
  const [kitchensCount, setKitchensCount] = useState(1);

  const toFt = (v: number) => (unitSys === 'm' ? v * 3.28084 : v);
  const toSqFt = (v: number) => (unitSys === 'm' ? v * 10.7639 : v);

  const convertedValue = useMemo(() => {
    switch (convType) {
      case 'ft_to_m':
        return convValue * 0.3048;
      case 'm_to_ft':
        return convValue * 3.28084;
      case 'sqft_to_sqm':
        return convValue * 0.092903;
      case 'sqm_to_sqft':
        return convValue * 10.7639;
    }
  }, [convType, convValue]);

  const roomResult = useMemo(() => {
    const l = toFt(roomL);
    const w = toFt(roomW);
    const h = toFt(roomH);
    const floorArea = l * w;
    const grossWalls = 2 * (l + w) * h;
    const ded = doorCount * toSqFt(doorArea) + winCount * toSqFt(winArea);
    const netWalls = Math.max(0, grossWalls - ded);
    const totalPaintable = netWalls + (includeCeiling ? floorArea : 0);
    return { floorArea, grossWalls, ded, netWalls, totalPaintable };
  }, [roomL, roomW, roomH, doorCount, doorArea, winCount, winArea, includeCeiling, unitSys]);

  const paintResult = useMemo(() => {
    const area = Math.max(0, paintAreaSqFt);
    const puttyKg = puttyCoverage > 0 ? area / puttyCoverage : 0;
    const primerL = primerCoverage > 0 ? area / primerCoverage : 0;
    const paintL = paintCoverage > 0 ? (area * paintCoats) / paintCoverage : 0;
    const estPaintCost = paintL * paintRatePerL;
    return { area, puttyKg, primerL, paintL, estPaintCost };
  }, [paintAreaSqFt, paintCoats, paintCoverage, primerCoverage, puttyCoverage, paintRatePerL]);

  const tileResult = useMemo(() => {
    const l = toFt(floorL);
    const w = toFt(floorW);
    const netArea = l * w;
    const withWasteArea = netArea * (1 + tileWastagePct / 100);
    const singleTileArea = Math.max(0.1, tileLenFt * tileWidFt);
    const totalTiles = Math.ceil(withWasteArea / singleTileArea);
    const boxes = tilesPerBox > 0 ? Math.ceil(totalTiles / tilesPerBox) : totalTiles;
    const estCost = withWasteArea * tileRateSqFt;
    return { netArea, withWasteArea, singleTileArea, totalTiles, boxes, estCost };
  }, [floorL, floorW, tileLenFt, tileWidFt, tilesPerBox, tileWastagePct, tileRateSqFt, unitSys]);

  const concreteResult = useMemo(() => {
    const lM = toFt(concL) * 0.3048;
    const wM = toFt(concW) * 0.3048;
    const tM = concThickIn * 0.0254;
    const wetM3 = lM * wM * tM;
    const dryM3 = wetM3 * concDryFactor;
    const partsMap = {
      '1:1.5:3': [1, 1.5, 3],
      '1:2:4': [1, 2, 4],
      '1:3:6': [1, 3, 6],
    };
    const [cP, sP, aP] = partsMap[concGrade];
    const sumP = cP + sP + aP;
    const cementM3 = (dryM3 * cP) / sumP;
    const cementBags = cementM3 / 0.0347; // 1 bag 50kg ≈ 0.0347 m3
    const sandCft = ((dryM3 * sP) / sumP) * 35.3147;
    const aggCft = ((dryM3 * aP) / sumP) * 35.3147;
    const cementCost = Math.ceil(cementBags) * cementBagRate;
    return { wetM3, dryM3, cementBags, sandCft, aggCft, cementCost };
  }, [concL, concW, concThickIn, concGrade, concDryFactor, cementBagRate, unitSys]);

  const brickResult = useMemo(() => {
    const lM = toFt(wallLen) * 0.3048;
    const hM = toFt(wallHt) * 0.3048;
    const tM = wallThickIn * 0.0254;
    const grossVolM3 = lM * hM * tM;
    const netVolM3 = grossVolM3 * Math.max(0, 1 - brickOpeningPct / 100);
    // Standard modular brick with mortar ≈ 0.20 * 0.10 * 0.10 = 0.002 m3 (~500 bricks/m3)
    const bricksExact = netVolM3 * 500;
    const bricksWithWaste = Math.ceil(bricksExact * 1.05);
    const mortarWetM3 = netVolM3 * 0.25;
    const mortarDryM3 = mortarWetM3 * 1.33;
    const cementBags = (mortarDryM3 / 7) / 0.0347; // assuming ~1:6 mortar
    const sandCft = ((mortarDryM3 * 6) / 7) * 35.3147;
    const estBrickCost = bricksWithWaste * brickRateEach;
    return { netVolM3, bricksWithWaste, cementBags, sandCft, estBrickCost };
  }, [wallLen, wallHt, wallThickIn, brickOpeningPct, brickRateEach, unitSys]);

  const plasterResult = useMemo(() => {
    const areaM2 = Math.max(0, plastAreaSqFt) * 0.092903;
    const thickM = plastThickMm / 1000;
    const wetM3 = areaM2 * thickM;
    const dryM3 = wetM3 * plastDryFactor;
    const parts = 1 + plastRatio;
    const cementBags = (dryM3 / parts) / 0.0347;
    const sandCft = ((dryM3 * plastRatio) / parts) * 35.3147;
    return { areaM2, wetM3, dryM3, cementBags, sandCft };
  }, [plastAreaSqFt, plastThickMm, plastRatio, plastDryFactor]);

  const woodResult = useMemo(() => {
    const frontArea = cabWidthFt * cabHeightFt;
    const sidePanels = 2 * cabDepthFt * cabHeightFt;
    const topBottom = 2 * cabWidthFt * cabDepthFt;
    const shelves = shelfCount * (cabWidthFt * Math.max(0.5, cabDepthFt - 0.15));
    const backArea = frontArea; // thinner ply usually, combined approx planning
    const totalPlySqFt = (frontArea + sidePanels + topBottom + shelves + backArea) * (1 + plyWastePct / 100);
    const sheets8x4 = Math.ceil(totalPlySqFt / 32);
    const laminateSheets = Math.ceil((frontArea * 1.35) / 32);
    const edgeBandMeters = Math.ceil((frontArea * 1.6) * 0.3048 * 2);
    const estPlyCost = sheets8x4 * plySheetRate;
    return { frontArea, totalPlySqFt, sheets8x4, laminateSheets, edgeBandMeters, estPlyCost };
  }, [cabWidthFt, cabHeightFt, cabDepthFt, shelfCount, plyWastePct, plySheetRate]);

  const lightingResult = useMemo(() => {
    const l = toFt(lightRoomL);
    const w = toFt(lightRoomW);
    const areaSqFt = l * w;
    const approxTotalWatts = areaSqFt * wattsPerSqFt;
    const fixtureCount = fixtureWatt > 0 ? Math.max(1, Math.ceil(approxTotalWatts / fixtureWatt)) : 1;
    const approxAmps230V = approxTotalWatts / 230;
    return { areaSqFt, approxTotalWatts, fixtureCount, approxAmps230V };
  }, [lightRoomL, lightRoomW, wattsPerSqFt, fixtureWatt, unitSys]);

  const mepChecklistSummary = useMemo(() => {
    const lightPoints = roomsCount * 3 + bathsCount * 2 + kitchensCount * 3;
    const socketPoints6A = roomsCount * 4 + kitchensCount * 2;
    const powerPoints16A = roomsCount * 1 + bathsCount * 1 + kitchensCount * 3;
    const plumbingOutlets = bathsCount * 4 + kitchensCount * 2;
    return { lightPoints, socketPoints6A, powerPoints16A, plumbingOutlets };
  }, [roomsCount, bathsCount, kitchensCount]);

  const handleResetCurrent = () => {
    setUnitSys('ft');
    setRoomL(14);
    setRoomW(12);
    setRoomH(10);
    setDoorCount(1);
    setDoorArea(21);
    setWinCount(2);
    setWinArea(16);
    setIncludeCeiling(true);
    setPaintAreaSqFt(650);
    setPaintCoats(2);
    setPaintCoverage(130);
    setPrimerCoverage(150);
    setPuttyCoverage(14);
    setFloorL(14);
    setFloorW(12);
    setTileLenFt(2);
    setTileWidFt(2);
    setTilesPerBox(4);
    setTileWastagePct(10);
    setConcL(20);
    setConcW(15);
    setConcThickIn(5);
    setConcGrade('1:1.5:3');
    setConcDryFactor(1.54);
    setWallLen(20);
    setWallHt(10);
    setWallThickIn(9);
    setBrickOpeningPct(10);
    setPlastAreaSqFt(400);
    setPlastThickMm(12);
    setPlastRatio(5);
    setCabWidthFt(7);
    setCabHeightFt(7);
    setCabDepthFt(2);
    setShelfCount(4);
    setPlyWastePct(12);
    setLightRoomL(16);
    setLightRoomW(12);
    setWattsPerSqFt(1.2);
    setFixtureWatt(12);
    setRoomsCount(3);
    setBathsCount(2);
    setKitchensCount(1);
  };

  const handleExportCurrent = (format: 'json' | 'csv') => {
    const payload = {
      calculator: activeCalc,
      unitSystem: unitSys,
      note: 'Approximate planning output only - not an engineering approval',
      roomResult,
      paintResult,
      tileResult,
      concreteResult,
      brickResult,
      plasterResult,
      woodResult,
      lightingResult,
      mepChecklistSummary,
    };
    if (format === 'json') {
      downloadJson(payload, `mn-construction-qty-${activeCalc}.json`);
    } else {
      downloadCsv(
        [
          ['Calculator', activeCalc],
          ['Disclaimer', 'Approximate planning aid only - not an engineering approval'],
          ['Room Net Wall Area (sq ft)', roomResult.netWalls.toFixed(1)],
          ['Paint Putty (kg)', paintResult.puttyKg.toFixed(1)],
          ['Paint Primer (L)', paintResult.primerL.toFixed(1)],
          ['Paint Emulsion (L)', paintResult.paintL.toFixed(1)],
          ['Tiles Required (nos)', tileResult.totalTiles],
          ['Tile Boxes', tileResult.boxes],
          ['Concrete Cement Bags (50kg)', concreteResult.cementBags.toFixed(1)],
          ['Bricks With 5% Waste', brickResult.bricksWithWaste],
          ['Plaster Cement Bags (50kg)', plasterResult.cementBags.toFixed(1)],
          ['Woodwork 8x4 Plywood Sheets', woodResult.sheets8x4],
          ['Lighting Approx Fixture Count', lightingResult.fixtureCount],
        ],
        `mn-construction-qty-${activeCalc}.csv`,
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Safety Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="font-semibold">
            {lang === 'hi'
              ? 'सुरक्षा व योजना चेतावनी — इंजीनियरिंग स्वीकृति नहीं'
              : 'Planning & Safety Notice — Not an Engineering Approval'}
          </p>
          <p className="mt-1">
            {lang === 'hi'
              ? 'सभी मात्रा, कंक्रीट ग्रेड, लाइटिंग वाट व इलेक्ट्रिकल-प्लंबिंग गणनाएँ केवल प्रारंभिक योजना और खरीदारी के अनुमान के लिए हैं। स्ट्रक्चरल, वायरिंग लोड या सुरक्षा स्वीकृति के लिए लाइसेंस प्राप्त इंजीनियर की सलाह अनिवार्य है।'
              : 'All quantities, concrete mixes, lighting wattage, and electrical/plumbing numbers are approximate planning aids—NOT structural or electrical engineering approvals. Always verify specifications with a licensed engineer.'}
          </p>
        </div>
      </div>

      {/* Unit Converter + Export Actions Bar */}
      <div className="print-hide flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E4E0D8] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <ArrowRightLeft className="h-4 w-4 text-[#1F4D3A]" />
          <span className="font-semibold text-[#1C1B18]">
            {lang === 'hi' ? 'इकाई कनवर्टर:' : 'Unit converter:'}
          </span>
          <input
            type="number"
            value={convValue}
            onChange={(e) => setConvValue(Number(e.target.value) || 0)}
            className="font-mono-num min-h-[36px] w-24 rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
          />
          <select
            value={convType}
            onChange={(e) => setConvType(e.target.value as typeof convType)}
            className="min-h-[36px] rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 py-1 text-xs"
          >
            <option value="sqft_to_sqm">sq ft → sq m</option>
            <option value="sqm_to_sqft">sq m → sq ft</option>
            <option value="ft_to_m">ft → m</option>
            <option value="m_to_ft">m → ft</option>
          </select>
          <span className="font-mono-num font-bold text-[#1F4D3A]">
            = {convertedValue.toFixed(2)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setUnitSys('ft')}
              className={`rounded-md px-2.5 py-1 font-semibold ${
                unitSys === 'ft' ? 'bg-[#1F4D3A] text-white' : 'text-[#5F5D57]'
              }`}
            >
              ft / sq ft
            </button>
            <button
              type="button"
              onClick={() => setUnitSys('m')}
              className={`rounded-md px-2.5 py-1 font-semibold ${
                unitSys === 'm' ? 'bg-[#1F4D3A] text-white' : 'text-[#5F5D57]'
              }`}
            >
              m / sq m
            </button>
          </div>
          <button
            type="button"
            onClick={handleResetCurrent}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 text-xs font-medium text-[#5F5D57] hover:bg-[#EDEAE2]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {tt.common.reset}
          </button>
          <button
            type="button"
            onClick={() => handleExportCurrent('json')}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
          >
            <Download className="h-3.5 w-3.5" />
            JSON
          </button>
          <button
            type="button"
            onClick={() => handleExportCurrent('csv')}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 text-xs font-medium text-[#1C1B18] hover:bg-[#EDEAE2]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={triggerBrowserPrint}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#1C1B18] px-3 py-1 text-xs font-semibold text-white"
          >
            <Printer className="h-3.5 w-3.5" />
            {tt.common.printPdf}
          </button>
        </div>
      </div>

      {/* Calculator Selector Pills/Tabs */}
      <div className="print-hide flex flex-wrap gap-2">
        {CALC_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveCalc(tab.id)}
            className={`min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              activeCalc === tab.id
                ? 'border-[#1F4D3A] bg-[#1F4D3A] text-[#F7F5F0]'
                : 'border-[#D8D3C8] bg-white text-[#1C1B18] hover:bg-[#EDEAE2]'
            }`}
          >
            {tab[lang]}
          </button>
        ))}
      </div>

      {/* Active Calculator Workspace */}
      <div className="print-sheet rounded-2xl border border-[#E4E0D8] bg-white p-6">
        {activeCalc === 'room' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                {lang === 'hi' ? 'कमरा व दीवार क्षेत्रफल कैलकुलेटर' : 'Room & Wall Area Calculator'}
              </h3>
              <div className="grid gap-3 sm:grid-cols-3">
                <NumField label={`${lang === 'hi' ? 'लंबाई' : 'Length'} (${unitSys})`} value={roomL} onChange={setRoomL} />
                <NumField label={`${lang === 'hi' ? 'चौड़ाई' : 'Width'} (${unitSys})`} value={roomW} onChange={setRoomW} />
                <NumField label={`${lang === 'hi' ? 'ऊँचाई' : 'Height'} (${unitSys})`} value={roomH} onChange={setRoomH} />
                <NumField label={lang === 'hi' ? 'दरवाजों की संख्या' : 'Doors (count)'} value={doorCount} onChange={setDoorCount} />
                <NumField label={`${lang === 'hi' ? '1 दरवाजा क्षेत्र' : 'Area/door'} (${unitSys === 'm' ? 'sq m' : 'sq ft'})`} value={doorArea} onChange={setDoorArea} />
                <NumField label={lang === 'hi' ? 'खिड़कियों की संख्या' : 'Windows (count)'} value={winCount} onChange={setWinCount} />
                <NumField label={`${lang === 'hi' ? '1 खिड़की क्षेत्र' : 'Area/window'} (${unitSys === 'm' ? 'sq m' : 'sq ft'})`} value={winArea} onChange={setWinArea} />
                <label className="flex items-center gap-2 pt-5 text-xs font-medium text-[#1C1B18] sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={includeCeiling}
                    onChange={(e) => setIncludeCeiling(e.target.checked)}
                    className="h-4 w-4 accent-[#1F4D3A]"
                  />
                  {lang === 'hi' ? 'छत का क्षेत्रफल जोड़ें' : 'Include ceiling area'}
                </label>
              </div>
            </div>
            <ResultPanel
              lang={lang}
              formula="Net Wall = 2 × (L + W) × H − (Doors + Windows)"
              rows={[
                { label: lang === 'hi' ? 'फ़र्श क्षेत्रफल' : 'Floor Area', value: `${roomResult.floorArea.toFixed(1)} sq ft` },
                { label: lang === 'hi' ? 'कुल दीवार क्षेत्र' : 'Gross Wall Area', value: `${roomResult.grossWalls.toFixed(1)} sq ft` },
                { label: lang === 'hi' ? 'कटौती (दरवाज़े/खिड़की)' : 'Openings Deducted', value: `−${roomResult.ded.toFixed(1)} sq ft` },
                { label: lang === 'hi' ? 'शुद्ध दीवार क्षेत्र' : 'Net Wall Area', value: `${roomResult.netWalls.toFixed(1)} sq ft`, highlight: true },
                { label: lang === 'hi' ? 'कुल पेंटेबल क्षेत्र' : 'Total Paintable Area', value: `${roomResult.totalPaintable.toFixed(1)} sq ft`, highlight: true },
              ]}
            />
          </div>
        )}

        {activeCalc === 'paint' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                {lang === 'hi' ? 'पेंट, प्राइमर व पुट्टी कैलकुलेटर' : 'Paint, Primer & Putty Calculator'}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumField label={lang === 'hi' ? 'कुल पेंट क्षेत्र (sq ft)' : 'Total Paintable Area (sq ft)'} value={paintAreaSqFt} onChange={setPaintAreaSqFt} />
                <NumField label={lang === 'hi' ? 'पेंट कोट की संख्या' : 'Paint Coats'} value={paintCoats} onChange={setPaintCoats} />
                <NumField label={lang === 'hi' ? 'पेंट कवरेज (sq ft / लीटर / कोट)' : 'Paint Coverage (sq ft / L / coat)'} value={paintCoverage} onChange={setPaintCoverage} />
                <NumField label={lang === 'hi' ? 'प्राइमर कवरेज (sq ft / लीटर)' : 'Primer Coverage (sq ft / L)'} value={primerCoverage} onChange={setPrimerCoverage} />
                <NumField label={lang === 'hi' ? 'पुट्टी कवरेज (sq ft / किग्रा)' : 'Putty Coverage (sq ft / kg)'} value={puttyCoverage} onChange={setPuttyCoverage} />
                <NumField label={lang === 'hi' ? 'अनुमानित पेंट दर (₹/लीटर, वैकल्पिक)' : 'Your Paint Rate (₹/L, optional)'} value={paintRatePerL} onChange={setPaintRatePerL} />
              </div>
            </div>
            <ResultPanel
              lang={lang}
              formula="Paint (L) = (Area × Coats) ÷ Coverage"
              rows={[
                { label: lang === 'hi' ? 'वॉल पुट्टी (2 कोट अनुमान)' : 'Wall Putty (2 coats approx)', value: `${paintResult.puttyKg.toFixed(1)} kg` },
                { label: lang === 'hi' ? 'प्राइमर (1 कोट)' : 'Primer (1 coat)', value: `${paintResult.primerL.toFixed(1)} L` },
                { label: lang === 'hi' ? 'इमल्शन पेंट कुल' : 'Emulsion Paint Total', value: `${paintResult.paintL.toFixed(1)} L`, highlight: true },
                ...(paintRatePerL > 0
                  ? [{ label: lang === 'hi' ? 'पेंट मटेरियल लागत' : 'Est. Paint Cost', value: formatINR(paintResult.estPaintCost), highlight: true }]
                  : []),
              ]}
            />
          </div>
        )}

        {activeCalc === 'tiles' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                {lang === 'hi' ? 'टाइल्स व फ़्लोरिंग कैलकुलेटर' : 'Tiles & Flooring Calculator'}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumField label={`${lang === 'hi' ? 'फ़र्श लंबाई' : 'Floor Length'} (${unitSys})`} value={floorL} onChange={setFloorL} />
                <NumField label={`${lang === 'hi' ? 'फ़र्श चौड़ाई' : 'Floor Width'} (${unitSys})`} value={floorW} onChange={setFloorW} />
                <NumField label={lang === 'hi' ? '1 टाइल लंबाई (ft)' : 'Tile Length (ft)'} value={tileLenFt} onChange={setTileLenFt} step={0.25} />
                <NumField label={lang === 'hi' ? '1 टाइल चौड़ाई (ft)' : 'Tile Width (ft)'} value={tileWidFt} onChange={setTileWidFt} step={0.25} />
                <NumField label={lang === 'hi' ? 'प्रति बॉक्स टाइल्स' : 'Tiles per Box'} value={tilesPerBox} onChange={setTilesPerBox} />
                <NumField label={lang === 'hi' ? 'कटिंग वेस्टेज (%)' : 'Wastage (%)'} value={tileWastagePct} onChange={setTileWastagePct} />
                <NumField label={lang === 'hi' ? 'आपकी टाइल दर (₹/sq ft, वैकल्पिक)' : 'Tile Rate (₹/sq ft, optional)'} value={tileRateSqFt} onChange={setTileRateSqFt} />
              </div>
            </div>
            <ResultPanel
              lang={lang}
              formula="Tiles = ceil((Floor Area × (1 + Wastage%)) ÷ Tile Area)"
              rows={[
                { label: lang === 'hi' ? 'शुद्ध क्षेत्रफल' : 'Net Floor Area', value: `${tileResult.netArea.toFixed(1)} sq ft` },
                { label: lang === 'hi' ? 'वेस्टेज सहित क्षेत्र' : 'With Wastage Area', value: `${tileResult.withWasteArea.toFixed(1)} sq ft` },
                { label: lang === 'hi' ? 'कुल टाइल्स' : 'Total Tiles Needed', value: `${tileResult.totalTiles} pcs`, highlight: true },
                { label: lang === 'hi' ? 'अनुमानित बॉक्स' : 'Estimated Boxes', value: `${tileResult.boxes} boxes`, highlight: true },
                ...(tileRateSqFt > 0
                  ? [{ label: lang === 'hi' ? 'टाइल मटेरियल राशि' : 'Est. Tile Cost', value: formatINR(tileResult.estCost) }]
                  : []),
              ]}
            />
          </div>
        )}

        {activeCalc === 'concrete' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                {lang === 'hi' ? 'कंक्रीट मात्रा कैलकुलेटर (सीमेंट/रेत/गिट्टी)' : 'Concrete Volume Calculator'}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumField label={`${lang === 'hi' ? 'स्लैब/फ़र्श लंबाई' : 'Length'} (${unitSys})`} value={concL} onChange={setConcL} />
                <NumField label={`${lang === 'hi' ? 'स्लैब/फ़र्श चौड़ाई' : 'Width'} (${unitSys})`} value={concW} onChange={setConcW} />
                <NumField label={lang === 'hi' ? 'मोटाई (इंच)' : 'Thickness (inches)'} value={concThickIn} onChange={setConcThickIn} />
                <div>
                  <label className="text-xs font-medium text-[#5F5D57]">
                    {lang === 'hi' ? 'मिक्स अनुपात' : 'Mix Ratio (C:S:A)'}
                  </label>
                  <select
                    value={concGrade}
                    onChange={(e) => setConcGrade(e.target.value as typeof concGrade)}
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 text-xs"
                  >
                    <option value="1:1.5:3">M20 (1 : 1.5 : 3)</option>
                    <option value="1:2:4">M15 (1 : 2 : 4)</option>
                    <option value="1:3:6">M10 (1 : 3 : 6)</option>
                  </select>
                </div>
                <NumField label={lang === 'hi' ? 'ड्राई वॉल्यूम फैक्टर' : 'Dry Volume Factor'} value={concDryFactor} onChange={setConcDryFactor} step={0.01} />
                <NumField label={lang === 'hi' ? 'सीमेंट बैग दर (₹, वैकल्पिक)' : 'Cement Rate ₹/bag (opt.)'} value={cementBagRate} onChange={setCementBagRate} />
              </div>
            </div>
            <ResultPanel
              lang={lang}
              formula="Dry Vol = Wet Vol × 1.54; Cement Bags = (Dry × C/Sum) ÷ 0.0347"
              rows={[
                { label: lang === 'hi' ? 'गीला आयतन (Wet)' : 'Wet Volume', value: `${concreteResult.wetM3.toFixed(2)} m³` },
                { label: lang === 'hi' ? 'सूखा आयतन (Dry)' : 'Dry Volume', value: `${concreteResult.dryM3.toFixed(2)} m³` },
                { label: lang === 'hi' ? 'सीमेंट (50 kg बैग)' : 'Cement (50kg bags)', value: `${Math.ceil(concreteResult.cementBags)} bags`, highlight: true },
                { label: lang === 'hi' ? 'रेत (Sand)' : 'Sand (approx)', value: `${concreteResult.sandCft.toFixed(1)} cu.ft` },
                { label: lang === 'hi' ? 'गिट्टी (Aggregate)' : 'Aggregate (approx)', value: `${concreteResult.aggCft.toFixed(1)} cu.ft` },
                ...(cementBagRate > 0
                  ? [{ label: lang === 'hi' ? 'केवल सीमेंट राशि' : 'Cement Cost Only', value: formatINR(concreteResult.cementCost) }]
                  : []),
              ]}
            />
          </div>
        )}

        {activeCalc === 'bricks' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                {lang === 'hi' ? 'ईंट व मोर्टार कैलकुलेटर' : 'Bricks / Blocks & Mortar Calculator'}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumField label={`${lang === 'hi' ? 'दीवार लंबाई' : 'Wall Length'} (${unitSys})`} value={wallLen} onChange={setWallLen} />
                <NumField label={`${lang === 'hi' ? 'दीवार ऊँचाई' : 'Wall Height'} (${unitSys})`} value={wallHt} onChange={setWallHt} />
                <NumField label={lang === 'hi' ? 'दीवार मोटाई (इंच, जैसे 9 या 4.5)' : 'Wall Thickness (inches)'} value={wallThickIn} onChange={setWallThickIn} step={0.5} />
                <NumField label={lang === 'hi' ? 'दरवाजा/खिड़की कटौती (%)' : 'Openings Deduction (%)'} value={brickOpeningPct} onChange={setBrickOpeningPct} />
                <NumField label={lang === 'hi' ? 'प्रति ईंट दर (₹, वैकल्पिक)' : 'Rate per Brick ₹ (opt.)'} value={brickRateEach} onChange={setBrickRateEach} />
              </div>
            </div>
            <ResultPanel
              lang={lang}
              formula="Bricks ≈ Net Wall Volume (m³) × 500 × 1.05 (5% wastage)"
              rows={[
                { label: lang === 'hi' ? 'शुद्ध दीवार आयतन' : 'Net Masonry Volume', value: `${brickResult.netVolM3.toFixed(2)} m³` },
                { label: lang === 'hi' ? 'अनुमानित ईंटें (+5%)' : 'Bricks (+5% waste)', value: `${brickResult.bricksWithWaste} nos`, highlight: true },
                { label: lang === 'hi' ? 'मोर्टार सीमेंट (~1:6)' : 'Mortar Cement (~1:6)', value: `${Math.ceil(brickResult.cementBags)} bags` },
                { label: lang === 'hi' ? 'मोर्टार रेत' : 'Mortar Sand', value: `${brickResult.sandCft.toFixed(1)} cu.ft` },
                ...(brickRateEach > 0
                  ? [{ label: lang === 'hi' ? 'केवल ईंट राशि' : 'Bricks Cost Only', value: formatINR(brickResult.estBrickCost) }]
                  : []),
              ]}
            />
          </div>
        )}

        {activeCalc === 'plaster' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                {lang === 'hi' ? 'प्लास्टर सीमेंट व रेत कैलकुलेटर' : 'Plaster Material Calculator'}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumField label={lang === 'hi' ? 'प्लास्टर क्षेत्रफल (sq ft)' : 'Plaster Area (sq ft)'} value={plastAreaSqFt} onChange={setPlastAreaSqFt} />
                <NumField label={lang === 'hi' ? 'प्लास्टर मोटाई (mm)' : 'Plaster Thickness (mm)'} value={plastThickMm} onChange={setPlastThickMm} />
                <div>
                  <label className="text-xs font-medium text-[#5F5D57]">
                    {lang === 'hi' ? 'मोर्टार अनुपात' : 'Mortar Mix Ratio'}
                  </label>
                  <select
                    value={plastRatio}
                    onChange={(e) => setPlastRatio(Number(e.target.value) as 4 | 5 | 6)}
                    className="mt-1 min-h-[40px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-2.5 text-xs"
                  >
                    <option value={4}>1 : 4 ({lang === 'hi' ? 'सीलिंग/मजबूत' : 'Ceiling / Rich'})</option>
                    <option value={5}>1 : 5 ({lang === 'hi' ? 'मानक दीवार' : 'Standard Wall'})</option>
                    <option value={6}>1 : 6 ({lang === 'hi' ? 'आंतरिक सामान्य' : 'Light Internal'})</option>
                  </select>
                </div>
                <NumField label={lang === 'hi' ? 'ड्राई वॉल्यूम फैक्टर' : 'Dry Factor'} value={plastDryFactor} onChange={setPlastDryFactor} step={0.01} />
              </div>
            </div>
            <ResultPanel
              lang={lang}
              formula={`Dry Vol = Area(m²) × (Thickness/1000) × ${plastDryFactor}`}
              rows={[
                { label: lang === 'hi' ? 'क्षेत्रफल (sq m)' : 'Area (sq m)', value: `${plasterResult.areaM2.toFixed(1)} m²` },
                { label: lang === 'hi' ? 'सूखा मोर्टार आयतन' : 'Dry Mortar Volume', value: `${plasterResult.dryM3.toFixed(2)} m³` },
                { label: lang === 'hi' ? 'सीमेंट (50 kg बैग)' : 'Cement (50kg bags)', value: `${plasterResult.cementBags.toFixed(1)} bags`, highlight: true },
                { label: lang === 'hi' ? 'प्लास्टर रेत' : 'Plaster Sand', value: `${plasterResult.sandCft.toFixed(1)} cu.ft`, highlight: true },
              ]}
            />
          </div>
        )}

        {activeCalc === 'woodwork' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                {lang === 'hi' ? 'वुडवर्क व फर्नीचर शीट कैलकुलेटर' : 'Wood / Furniture Basic Material Estimator'}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumField label={lang === 'hi' ? 'कैबिनेट/वार्डरोब चौड़ाई (ft)' : 'Unit Width (ft)'} value={cabWidthFt} onChange={setCabWidthFt} />
                <NumField label={lang === 'hi' ? 'ऊँचाई (ft)' : 'Unit Height (ft)'} value={cabHeightFt} onChange={setCabHeightFt} />
                <NumField label={lang === 'hi' ? 'गहराई (ft)' : 'Unit Depth (ft)'} value={cabDepthFt} onChange={setCabDepthFt} step={0.25} />
                <NumField label={lang === 'hi' ? 'शेल्फ़ की संख्या' : 'Internal Shelves'} value={shelfCount} onChange={setShelfCount} />
                <NumField label={lang === 'hi' ? 'कटिंग वेस्टेज (%)' : 'Cutting Wastage (%)'} value={plyWastePct} onChange={setPlyWastePct} />
                <NumField label={lang === 'hi' ? '1 प्लाई शीट दर (₹, वैकल्पिक)' : 'Rate per 8x4 Sheet ₹ (opt.)'} value={plySheetRate} onChange={setPlySheetRate} />
              </div>
            </div>
            <ResultPanel
              lang={lang}
              formula="8×4 ft Ply Sheets = ceil((Box Panels + Shelves + Wastage%) ÷ 32 sq ft)"
              rows={[
                { label: lang === 'hi' ? 'सामने का क्षेत्रफल' : 'Elevation Area', value: `${woodResult.frontArea.toFixed(1)} sq ft` },
                { label: lang === 'hi' ? 'कुल बोर्ड क्षेत्र (वेस्टेज सहित)' : 'Total Board Area (incl. waste)', value: `${woodResult.totalPlySqFt.toFixed(1)} sq ft` },
                { label: lang === 'hi' ? 'अनुमानित 8×4 प्लाई शीट' : 'Approx 8×4 ft Ply Sheets', value: `${woodResult.sheets8x4} sheets`, highlight: true },
                { label: lang === 'hi' ? 'बाहरी लेमिनेट शीट (अनुमान)' : 'Outer Laminate Sheets (approx)', value: `${woodResult.laminateSheets} sheets` },
                { label: lang === 'hi' ? 'एज-बैंडिंग टेप (अनुमान)' : 'Edge Banding (approx)', value: `${woodResult.edgeBandMeters} m` },
                ...(plySheetRate > 0
                  ? [{ label: lang === 'hi' ? 'केवल प्लाई लागत' : 'Ply Cost Only', value: formatINR(woodResult.estPlyCost) }]
                  : []),
              ]}
            />
          </div>
        )}

        {activeCalc === 'lighting' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                {lang === 'hi' ? 'लाइटिंग फ़िक्स्चर व रूम लोड योजना सहायता' : 'Lighting Fixture & Room-Load Planning Aid'}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <NumField label={`${lang === 'hi' ? 'कमरे की लंबाई' : 'Room Length'} (${unitSys})`} value={lightRoomL} onChange={setLightRoomL} />
                <NumField label={`${lang === 'hi' ? 'कमरे की चौड़ाई' : 'Room Width'} (${unitSys})`} value={lightRoomW} onChange={setLightRoomW} />
                <NumField label={lang === 'hi' ? 'लक्ष्य LED वाट प्रति sq ft' : 'Target LED Watts / sq ft'} value={wattsPerSqFt} onChange={setWattsPerSqFt} step={0.1} />
                <NumField label={lang === 'hi' ? 'प्रति लाइट फ़िक्स्चर वाट' : 'Watts per Fixture'} value={fixtureWatt} onChange={setFixtureWatt} />
              </div>
            </div>
            <ResultPanel
              lang={lang}
              formula="Fixtures = ceil((Room Area × Target W/sq ft) ÷ Fixture Wattage)"
              rows={[
                { label: lang === 'hi' ? 'कमरे का क्षेत्रफल' : 'Room Area', value: `${lightingResult.areaSqFt.toFixed(1)} sq ft` },
                { label: lang === 'hi' ? 'अनुमानित कुल लाइटिंग लोड' : 'Approx Lighting Load', value: `${Math.round(lightingResult.approxTotalWatts)} W`, highlight: true },
                { label: lang === 'hi' ? 'सुझावित फ़िक्स्चर संख्या' : 'Approx Fixture Count', value: `${lightingResult.fixtureCount} lights`, highlight: true },
                { label: lang === 'hi' ? 'अनुमानित करंट (@230V, संदर्भ)' : 'Approx Current (@230V ref)', value: `${lightingResult.approxAmps230V.toFixed(2)} A` },
              ]}
            />
          </div>
        )}

        {activeCalc === 'mep_checklist' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h3 className="font-display text-lg font-bold text-[#1C1B18]">
                {lang === 'hi'
                  ? 'इलेक्ट्रिकल व प्लंबिंग प्लानिंग पॉइंट गाइड (केवल चेकलिस्ट)'
                  : 'Electrical & Plumbing Planning Quantities (Approximate Checklist)'}
              </h3>
              <p className="text-xs text-[#5F5D57]">
                {lang === 'hi'
                  ? 'यह एक सामान्य पॉइंट गिनती सहायता है ताकि आप कॉन्ट्रैक्टर के साथ स्विचबोर्ड और नल पॉइंट की योजना बना सकें। यह वायर गेज या पाइप प्रेशर डिज़ाइन नहीं है।'
                  : 'A basic point-counting aid to plan switchboards and plumbing outlets with your contractor. This is NOT wire-gauge or pipe-pressure engineering.'}
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <NumField label={lang === 'hi' ? 'कमरे / हॉल' : 'Rooms / Living'} value={roomsCount} onChange={setRoomsCount} />
                <NumField label={lang === 'hi' ? 'बाथरूम' : 'Bathrooms'} value={bathsCount} onChange={setBathsCount} />
                <NumField label={lang === 'hi' ? 'रसोई (Kitchen)' : 'Kitchens'} value={kitchensCount} onChange={setKitchensCount} />
              </div>
            </div>
            <ResultPanel
              lang={lang}
              formula="Planning estimate: ~3 lights + ~4 6A sockets per room; ~4 outlets per bath"
              rows={[
                { label: lang === 'hi' ? 'अनुमानित लाइट/फैन पॉइंट' : 'Approx Light/Fan Points', value: `${mepChecklistSummary.lightPoints} pts`, highlight: true },
                { label: lang === 'hi' ? '6A सामान्य सॉकेट पॉइंट' : 'Approx 6A Sockets', value: `${mepChecklistSummary.socketPoints6A} pts` },
                { label: lang === 'hi' ? '16A पावर पॉइंट (AC/गीज़र/रसोई)' : 'Approx 16A Power Points', value: `${mepChecklistSummary.powerPoints16A} pts` },
                { label: lang === 'hi' ? 'प्लंबिंग पॉइंट (मिक्सर/फ्लश/सिंक)' : 'Approx Plumbing Outlets', value: `${mepChecklistSummary.plumbingOutlets} pts`, highlight: true },
              ]}
            />
          </div>
        )}
      </div>
    </div>
  );
};

const NumField: React.FC<{
  label: string;
  value: number;
  onChange: (n: number) => void;
  step?: number;
}> = ({ label, value, onChange, step = 1 }) => (
  <div>
    <label className="block text-xs font-medium text-[#5F5D57]">{label}</label>
    <input
      type="number"
      min={0}
      step={step}
      value={value}
      onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
      className="font-mono-num mt-1 min-h-[40px] w-full rounded-lg border border-[#D8D3C8] bg-[#FAF9F6] px-3 py-1.5 text-sm text-[#1C1B18]"
    />
  </div>
);

const ResultPanel: React.FC<{
  lang: 'hi' | 'en';
  formula: string;
  rows: Array<{ label: string; value: string; highlight?: boolean }>;
}> = ({ lang, formula, rows }) => (
  <div className="flex flex-col justify-between rounded-xl border border-[#1F4D3A]/25 bg-[#FAF9F6] p-5 lg:col-span-5">
    <div>
      <h4 className="font-display text-sm font-bold text-[#1C1B18]">
        {lang === 'hi' ? 'अनुमानित परिणाम' : 'Calculated Planning Output'}
      </h4>
      <dl className="mt-4 divide-y divide-[#E4E0D8] text-xs">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between py-2.5">
            <dt className="text-[#5F5D57]">{r.label}</dt>
            <dd
              className={`font-mono-num font-bold ${
                r.highlight ? 'text-sm text-[#1F4D3A]' : 'text-[#1C1B18]'
              }`}
            >
              {r.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>

    <div className="mt-4 rounded-lg border border-[#E4E0D8] bg-white p-3 text-[11px] text-[#5F5D57]">
      <span className="font-semibold text-[#1C1B18]">
        {lang === 'hi' ? 'फ़ॉर्मूला:' : 'Formula:'}
      </span>{' '}
      <span className="font-mono-num">{formula}</span>
    </div>
  </div>
);
