import { useMemo, useRef, useState } from 'react';
import type { PointerEvent, WheelEvent } from 'react';
import type { Park, Spot } from '../data/spots';

type Props = {
  spots: Spot[];
  selectedSpotId: string | null;
  answers: Record<string, string>;
  graded: boolean;
  activePark: Park | 'mixed';
  onSelectSpot: (spotId: string) => void;
};

type AreaPath = {
  name: string;
  d: string;
  fill: string;
  label: [number, number];
};

type Building = {
  x: number;
  y: number;
  w: number;
  h: number;
  rotate?: number;
  kind?: 'large' | 'small' | 'water' | 'mountain' | 'castle';
};

const areaPaths: Record<Park, AreaPath[]> = {
  land: [
    { name: 'ワールドバザール', d: 'M44 74 L56 74 L59 97 L41 97 Z', fill: '#f5dda9', label: [50, 86] },
    { name: 'アドベンチャーランド', d: 'M19 67 L32 56 L48 62 L43 82 L21 84 L13 75 Z', fill: '#c5dfb5', label: [31, 72] },
    { name: 'ウエスタンランド', d: 'M16 40 L35 29 L49 41 L46 60 L27 62 L12 53 Z', fill: '#dfc28a', label: [31, 47] },
    { name: 'クリッターカントリー', d: 'M8 56 L22 50 L29 61 L22 75 L8 70 Z', fill: '#b7d78e', label: [18, 63] },
    { name: 'ファンタジーランド', d: 'M41 25 L62 21 L72 38 L66 57 L47 58 L37 43 Z', fill: '#f0cbdc', label: [55, 40] },
    { name: 'トゥーンタウン', d: 'M62 13 L83 10 L91 24 L82 38 L64 34 Z', fill: '#cfe0fb', label: [75, 24] },
    { name: 'トゥモローランド', d: 'M66 38 L91 35 L95 57 L77 70 L62 60 Z', fill: '#c3e7ea', label: [79, 52] },
  ],
  sea: [
    { name: 'メディテレーニアンハーバー', d: 'M30 66 L47 60 L62 70 L57 88 L35 90 L20 78 Z', fill: '#d6eafa', label: [41, 78] },
    { name: 'アメリカンウォーターフロント', d: 'M10 38 L30 28 L47 39 L42 58 L20 62 L8 52 Z', fill: '#eccbb9', label: [27, 46] },
    { name: 'ポートディスカバリー', d: 'M39 23 L56 18 L68 30 L61 45 L43 45 Z', fill: '#c0e4e9', label: [53, 32] },
    { name: 'ロストリバーデルタ', d: 'M62 36 L86 34 L94 52 L82 68 L62 61 Z', fill: '#bfdca9', label: [77, 50] },
    { name: 'アラビアンコースト', d: 'M63 62 L87 64 L91 82 L75 93 L58 82 Z', fill: '#efd191', label: [75, 76] },
    { name: 'マーメイドラグーン', d: 'M48 72 L61 67 L72 77 L65 92 L48 91 L40 81 Z', fill: '#cec8ef', label: [56, 81] },
    { name: 'ミステリアスアイランド', d: 'M42 47 L58 42 L69 54 L62 68 L45 68 L36 56 Z', fill: '#c6c1b9', label: [52, 57] },
    { name: 'ファンタジースプリングス', d: 'M66 11 L92 8 L97 27 L78 38 L62 27 Z', fill: '#decdf4', label: [79, 23] },
  ],
};

const buildings: Record<Park, Building[]> = {
  land: [
    { x: 45, y: 79, w: 10, h: 14, kind: 'large' },
    { x: 39, y: 83, w: 6, h: 9, rotate: -8 },
    { x: 56, y: 82, w: 6, h: 9, rotate: 8 },
    { x: 47, y: 93, w: 5, h: 5 },
    { x: 52, y: 93, w: 5, h: 5 },
    { x: 30, y: 69, w: 12, h: 8, rotate: -18, kind: 'large' },
    { x: 21, y: 70, w: 7, h: 6, rotate: 18 },
    { x: 35, y: 78, w: 8, h: 5, rotate: -5 },
    { x: 27, y: 75, w: 7, h: 5, rotate: 14 },
    { x: 38, y: 67, w: 6, h: 5, rotate: -16 },
    { x: 26, y: 42, w: 15, h: 10, rotate: -12, kind: 'large' },
    { x: 35, y: 52, w: 9, h: 6, rotate: 10 },
    { x: 18, y: 44, w: 8, h: 7, rotate: 18 },
    { x: 42, y: 42, w: 6, h: 8, rotate: -12 },
    { x: 12, y: 60, w: 12, h: 11, rotate: -18, kind: 'mountain' },
    { x: 19, y: 57, w: 7, h: 6, rotate: 8 },
    { x: 49, y: 32, w: 10, h: 12, rotate: 3, kind: 'castle' },
    { x: 57, y: 45, w: 8, h: 7, rotate: -8 },
    { x: 44, y: 48, w: 8, h: 7, rotate: 8 },
    { x: 52, y: 49, w: 6, h: 6, rotate: -18 },
    { x: 62, y: 38, w: 7, h: 5, rotate: 12 },
    { x: 68, y: 18, w: 8, h: 6, rotate: 10 },
    { x: 78, y: 20, w: 8, h: 7, rotate: -12 },
    { x: 73, y: 30, w: 7, h: 5 },
    { x: 84, y: 27, w: 6, h: 5, rotate: 18 },
    { x: 72, y: 43, w: 14, h: 11, rotate: 8, kind: 'large' },
    { x: 82, y: 56, w: 8, h: 7, rotate: -12 },
    { x: 65, y: 56, w: 7, h: 6, rotate: 18 },
    { x: 69, y: 61, w: 6, h: 5, rotate: -8 },
    { x: 86, y: 48, w: 6, h: 5, rotate: 12 },
  ],
  sea: [
    { x: 35, y: 70, w: 10, h: 8, rotate: -12 },
    { x: 43, y: 78, w: 13, h: 8, rotate: 12, kind: 'large' },
    { x: 31, y: 80, w: 6, h: 5, rotate: 9 },
    { x: 53, y: 84, w: 6, h: 5, rotate: -12 },
    { x: 22, y: 40, w: 12, h: 15, rotate: -6, kind: 'large' },
    { x: 15, y: 52, w: 10, h: 7, rotate: 14 },
    { x: 33, y: 34, w: 9, h: 7, rotate: 18 },
    { x: 12, y: 44, w: 7, h: 5, rotate: -18 },
    { x: 33, y: 52, w: 7, h: 5, rotate: 8 },
    { x: 48, y: 28, w: 12, h: 8, rotate: -8 },
    { x: 56, y: 36, w: 7, h: 6, rotate: 10 },
    { x: 43, y: 38, w: 7, h: 5, rotate: 18 },
    { x: 70, y: 43, w: 13, h: 8, rotate: 12, kind: 'large' },
    { x: 78, y: 54, w: 9, h: 7, rotate: -16 },
    { x: 84, y: 46, w: 6, h: 6, rotate: 14 },
    { x: 66, y: 55, w: 7, h: 5, rotate: -6 },
    { x: 70, y: 70, w: 12, h: 10, rotate: 8, kind: 'large' },
    { x: 78, y: 82, w: 8, h: 6, rotate: -12 },
    { x: 63, y: 78, w: 7, h: 6, rotate: 16 },
    { x: 53, y: 76, w: 12, h: 10, kind: 'large' },
    { x: 50, y: 53, w: 12, h: 12, kind: 'mountain' },
    { x: 40, y: 61, w: 7, h: 6, rotate: -10 },
    { x: 58, y: 63, w: 6, h: 5, rotate: 12 },
    { x: 75, y: 20, w: 13, h: 10, rotate: -10, kind: 'large' },
    { x: 86, y: 25, w: 8, h: 6, rotate: 12 },
    { x: 67, y: 27, w: 7, h: 5, rotate: 16 },
    { x: 83, y: 15, w: 6, h: 5, rotate: -16 },
  ],
};

export default function QuizMap({ spots, selectedSpotId, answers, graded, activePark, onSelectSpot }: Props) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const lastPinchDistance = useRef(0);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const parkForMap = useMemo(() => (activePark === 'sea' ? 'sea' : 'land'), [activePark]);

  function transformPosition(spot: Spot) {
    if (activePark !== 'mixed') return { x: spot.x, y: spot.y };
    if (spot.park === 'land') return { x: spot.x * 0.46 + 2, y: spot.y * 0.9 + 5 };
    return { x: spot.x * 0.44 + 53, y: spot.y * 0.9 + 5 };
  }

  function updatePan(dx: number, dy: number) {
    setView((current) => ({ ...current, x: current.x + dx, y: current.y + dy }));
  }

  function updateScale(delta: number) {
    setView((current) => ({
      ...current,
      scale: Math.min(3.2, Math.max(0.82, current.scale + delta)),
    }));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    mapRef.current?.setPointerCapture(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const previous = pointers.current.get(event.pointerId);
    if (!previous) return;

    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const activePointers = [...pointers.current.values()];

    if (activePointers.length === 1) {
      updatePan(event.clientX - previous.x, event.clientY - previous.y);
    }

    if (activePointers.length >= 2) {
      const [first, second] = activePointers;
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      if (lastPinchDistance.current > 0) {
        updateScale((distance - lastPinchDistance.current) / 220);
      }
      lastPinchDistance.current = distance;
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
    if (pointers.current.size < 2) lastPinchDistance.current = 0;
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    updateScale(event.deltaY > 0 ? -0.08 : 0.08);
  }

  function handlePinPointerDown(event: PointerEvent<HTMLButtonElement>) {
    event.stopPropagation();
    pointers.current.clear();
    lastPinchDistance.current = 0;
  }

  function getPinState(spot: Spot) {
    if (!answers[spot.id]) return 'unanswered';
    if (!graded) return 'answered';
    return answers[spot.id] === spot.id ? 'correct' : 'wrong';
  }

  function renderPark(park: Park, transform?: string) {
    return (
      <g transform={transform}>
        <rect className="map-ground" x="2" y="2" width="96" height="96" rx="10" />
        {areaPaths[park].map((area) => (
          <g key={area.name}>
            <path className="map-area" d={area.d} fill={area.fill} />
            <text className="map-label" x={area.label[0]} y={area.label[1]}>
              {area.name}
            </text>
          </g>
        ))}
        {park === 'land' ? <LandDetails /> : <SeaDetails />}
        {buildings[park].map((building, index) => (
          <rect
            className={`map-building ${building.kind ? `is-${building.kind}` : ''}`}
            height={building.h}
            key={`${park}-b-${index}`}
            rx="1.4"
            transform={`rotate(${building.rotate ?? 0} ${building.x + building.w / 2} ${building.y + building.h / 2})`}
            width={building.w}
            x={building.x}
            y={building.y}
          />
        ))}
        {park === 'land' ? <LandOutlineDetails /> : <SeaOutlineDetails />}
      </g>
    );
  }

  return (
    <section className="map-panel">
      <div
        className="map-viewport"
        ref={mapRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
      >
        <div className="quiz-map" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
          <svg className="schematic-map" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {activePark === 'mixed' ? (
              <>
                {renderPark('land', 'translate(2 5) scale(.46 .9)')}
                {renderPark('sea', 'translate(53 5) scale(.44 .9)')}
                <line className="map-divider" x1="50" x2="50" y1="3" y2="97" />
                <text className="map-title-label" x="25" y="7">LAND</text>
                <text className="map-title-label" x="75" y="7">SEA</text>
              </>
            ) : (
              renderPark(parkForMap)
            )}
          </svg>

          {spots.map((spot, index) => {
            const position = transformPosition(spot);
            return (
              <button
                className={`map-pin ${getPinState(spot)} ${selectedSpotId === spot.id ? 'is-selected' : ''}`}
                key={spot.id}
                type="button"
                style={{ left: `${position.x}%`, top: `${position.y}%` }}
                onPointerDown={handlePinPointerDown}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelectSpot(spot.id);
                }}
                aria-label={`${index + 1}番`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>
      <div className="map-tools">
        <button type="button" onClick={() => updateScale(0.15)}>+</button>
        <button type="button" onClick={() => updateScale(-0.15)}>-</button>
        <button type="button" onClick={() => setView({ scale: 1, x: 0, y: 0 })}>戻す</button>
      </div>
    </section>
  );
}

function LandDetails() {
  return (
    <>
      <path className="map-water" d="M8 63 C17 59, 23 64, 28 58 C33 52, 38 54, 46 57 C56 60, 67 58, 78 54" />
      <path className="map-road-line" d="M50 96 L50 78 C50 69, 47 62, 48 55 C50 46, 57 42, 66 42" />
      <path className="map-road-line" d="M16 72 C29 64, 42 60, 50 55 C59 49, 73 48, 91 48" />
      <path className="map-road-line thin" d="M31 47 C38 43, 43 42, 50 43" />
      <path className="map-road-line thin" d="M57 38 C66 32, 77 28, 89 24" />
      <circle className="map-hub" cx="50" cy="56" r="7" />
      <path className="map-icon-stroke" d="M49 39 L53 31 L57 39 Z" />
      <circle className="map-icon-stroke" cx="18" cy="61" r="6" />
      <circle className="map-icon-stroke" cx="79" cy="48" r="7" />
    </>
  );
}

function LandOutlineDetails() {
  return (
    <>
      <path className="map-outline" d="M48 74 L52 74 L55 96 L45 96 Z" />
      <path className="map-outline" d="M47 26 L55 21 L63 28 L63 39 L57 44 L49 41 L44 34 Z" />
      <path className="map-outline" d="M24 35 L35 29 L46 38 L43 50 L30 55 L20 48 Z" />
      <path className="map-outline" d="M66 36 L83 33 L92 45 L88 58 L74 64 L62 55 Z" />
      <path className="map-outline" d="M62 14 L80 10 L90 20 L84 34 L66 32 Z" />
      <path className="map-outline" d="M13 58 L23 52 L29 61 L23 72 L12 69 Z" />
    </>
  );
}

function SeaDetails() {
  return (
    <>
      <path className="map-water-fill" d="M33 65 C37 52, 49 48, 61 52 C72 56, 72 70, 63 78 C51 89, 31 81, 33 65 Z" />
      <path className="map-water" d="M10 75 C25 68, 34 66, 42 70 C51 75, 61 78, 75 75" />
      <path className="map-road-line" d="M38 86 C31 74, 30 59, 39 48 C49 36, 65 33, 83 42" />
      <path className="map-road-line" d="M18 48 C31 47, 39 49, 48 55 C60 63, 70 68, 87 75" />
      <path className="map-road-line thin" d="M52 31 C59 36, 63 43, 62 52" />
      <path className="map-road-line thin" d="M74 22 C76 33, 78 39, 83 47" />
      <circle className="map-mountain" cx="53" cy="56" r="8" />
      <circle className="map-icon-stroke" cx="26" cy="48" r="6" />
      <circle className="map-icon-stroke" cx="77" cy="49" r="6" />
    </>
  );
}

function SeaOutlineDetails() {
  return (
    <>
      <path className="map-outline" d="M20 34 L34 29 L46 37 L42 56 L24 61 L12 52 Z" />
      <path className="map-outline" d="M42 24 L57 19 L66 29 L60 43 L45 44 Z" />
      <path className="map-outline" d="M64 36 L85 35 L93 50 L82 66 L63 60 Z" />
      <path className="map-outline" d="M65 64 L86 65 L90 80 L76 92 L59 82 Z" />
      <path className="map-outline" d="M42 49 L58 43 L68 55 L61 67 L45 67 L36 56 Z" />
      <path className="map-outline" d="M66 12 L91 9 L96 26 L79 37 L62 27 Z" />
    </>
  );
}
