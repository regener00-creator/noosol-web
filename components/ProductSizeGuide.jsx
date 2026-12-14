'use client';

import { createPortal } from 'react-dom';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import guides from '@/data/size-guides.json';

// Positions of the two printed dimension lines in each guide's 2000 × 2000 artwork.
// Each pair is [x of the height arrow, y of the width arrow].
const dimensionLines = {
  '05402': [1148, 976],
  '04255': [1048, 976],
  '05898': [948, 976],
  '04508': [1048, 876],
  '11740': [948, 776],
  '09106': [1248, 1079],
  '04257': [1046, 1104],
  '05899': [1046, 1051],
  '10496': [1148, 976],
  '05891': [1048, 876],
  '07041': [1218, 1071],
  '06074/1': [986, 1011],
  '04259': [1093, 1046],
  '10232': [1038, 935],
  '05712': [1068, 823],
  '07073': [868, 821],
  '11144': [748, 906],
  '06680': [1296, 1378],
  '10740': [1545, 1329],
};

const inchesToCm = (inches) => Number((inches * 2.54).toFixed(1));
const artworkUnitsPerCm = 50 / 2.54;
const bagRight = 1820;
const baseline = 1720;

function MetricRulers() {
  const bottom = 1840;
  const bottomLabelY = bottom + 36;
  const right = 1945;
  return (
    <g fill="#45636a" fontSize="25">
      <path d={`M70 ${bottom}H${bagRight} M${right} 220V${baseline}`} fill="none" stroke="#789095" strokeWidth="2" />
      {Array.from({ length: 18 }, (_, index) => {
        const cm = index * 5;
        const x = bagRight - cm * artworkUnitsPerCm;
        const major = cm % 10 === 0;
        return (
          <g key={cm} textAnchor="middle">
            <path d={`M${x} ${bottom}v${major ? 15 : 8}`} stroke="#789095" strokeWidth="2" />
            {major && <text x={x} y={bottomLabelY}>{cm}</text>}
          </g>
        );
      })}
      {Array.from({ length: 16 }, (_, index) => {
        const cm = index * 5;
        const y = baseline - cm * artworkUnitsPerCm;
        const major = cm % 10 === 0;
        return (
          <g key={cm}>
            <path d={`M${right} ${y}h${major ? 10 : 5}`} stroke="#789095" strokeWidth="2" />
            {major && <text x={right + 13} y={y} dominantBaseline="central">{cm}</text>}
          </g>
        );
      })}
      <text x="1885" y={bottomLabelY} textAnchor="middle">ซม.</text>
    </g>
  );
}

function DimensionLabel({ x, y, label, inches, width }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-width / 2} y="-38" width={width} height="81" rx="10" fill="#eb7300" />
      <text dominantBaseline="central" textAnchor="middle" fill="white" fontWeight="700">
        <tspan x="0" y="-13" fontSize="31">{label} {inches} นิ้ว</tspan>
        <tspan x="0" y="19" fontSize="24" fontWeight="400">({inchesToCm(inches)} ซม)</tspan>
      </text>
    </g>
  );
}

const paperWidth = 21 * artworkUnitsPerCm;
const paperHeight = 29.7 * artworkUnitsPerCm;
const paperHome = { x: 90, y: baseline - paperHeight };

function MovablePaper({ active }) {
  const [position, setPosition] = useState(paperHome);
  const drag = useRef(null);

  function place(x, y) {
    setPosition({
      x: Math.max(4, Math.min(1996 - paperWidth, x)),
      y: Math.max(100, Math.min(1888 - paperHeight, y)),
    });
  }

  function startDrag(event) {
    if (!active || event.button !== 0 || !event.isPrimary) return;
    const bounds = event.currentTarget.ownerSVGElement.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      start: position, scale: 2000 / bounds.width,
    };
  }

  function onDrag(event) {
    const origin = drag.current;
    if (origin?.id !== event.pointerId) return;
    place(origin.start.x + (event.clientX - origin.x) * origin.scale,
          origin.start.y + (event.clientY - origin.y) * origin.scale);
  }

  function handleKey(event) {
    const step = event.shiftKey ? 50 : 10;
    const { x, y } = position;
    switch (event.key) {
      case 'ArrowLeft': place(x - step, y); break;
      case 'ArrowRight': place(x + step, y); break;
      case 'ArrowUp': place(x, y - step); break;
      case 'ArrowDown': place(x, y + step); break;
      case 'Home': setPosition(paperHome); break;
      default: return;
    }
    event.stopPropagation();
    event.preventDefault();
  }

  return (
    <svg viewBox="0 0 2000 2000" className="pointer-events-none absolute inset-0 h-full w-full select-none">
      {/* Cover the paper and inch caption printed in the source JPG. */}
      <rect x="76" y="1010" width="444" height="724" fill="white" />
      <g
        transform={`translate(${position.x} ${position.y})`}
        tabIndex={active ? 0 : -1}
        aria-label="ลากกระดาษ A4 เพื่อเทียบขนาด หรือใช้ปุ่มลูกศร กด Home เพื่อคืนตำแหน่ง"
        style={{ pointerEvents: active ? 'all' : 'none', touchAction: 'none' }}
        className="cursor-grab active:cursor-grabbing"
        onPointerDown={startDrag}
        onPointerMove={onDrag}
        onLostPointerCapture={() => { drag.current = null; }}
        onTouchStart={(event) => event.stopPropagation()}
        onTouchEnd={(event) => event.stopPropagation()}
        onKeyDown={handleKey}
        onDoubleClick={() => setPosition(paperHome)}
        textAnchor="middle"
      >
        <title>ลากกระดาษ A4 เพื่อเทียบขนาด ดับเบิลคลิกเพื่อวางกลับที่เดิม</title>
        <rect y="-96" width={paperWidth} height="95" rx="10" fill="white" fillOpacity=".94" />
        <text x={paperWidth / 2} y="-57" fontSize="26" fill="#555">กว้าง 8.27 × สูง 11.69 นิ้ว</text>
        <text x={paperWidth / 2} y="-15" fontSize="24" fill="#45636a">(21 × 29.7 ซม)</text>
        <rect width={paperWidth} height={paperHeight} fill="white" fillOpacity=".72" stroke="#aab3b5" strokeWidth="3" />
        <path d={`M${paperWidth - 30} 0v30h30Z`} fill="#edf0f0" stroke="#aab3b5" strokeWidth="2" />
        <text x={paperWidth / 2} y={paperHeight / 2} dominantBaseline="central" fontSize="74" fill="#202627">A4</text>
      </g>
    </svg>
  );
}

function GuideDimensions({ guide }) {
  const lines = dimensionLines[guide.code];
  if (!lines) return null;
  const [heightX, widthY] = lines;
  const bagCenter = bagRight - guide.width * 25;
  // The narrow cup bag has its printed width caption to the left of the arrow.
  const widthX = guide.code === '10740' ? 1450 : bagCenter;
  const heightY = baseline - guide.height * 25;
  const gussetCmAbove = guide.category.endsWith("ก้น");
  return (
    <svg viewBox="0 0 2000 2000" aria-hidden="true" focusable="false"
      className="pointer-events-none absolute inset-0 h-full w-full select-none">
      <MetricRulers />
      <DimensionLabel x={widthX} y={widthY} label="กว้าง" inches={guide.width} width={162 + String(guide.width).length * 18} />
      <DimensionLabel x={heightX} y={heightY} label="สูง" inches={guide.height} width={116 + String(guide.height).length * 18} />
      {guide.gusset > 0 && (
        <text
          x={bagCenter}
          y={gussetCmAbove ? 1647 : 1752}
          textAnchor="middle"
          fill={gussetCmAbove ? 'white' : '#45636a'}
          stroke={gussetCmAbove ? '#252c30' : undefined}
          strokeWidth={2}
          paintOrder="stroke"
          fontSize="24"
          fontWeight="400"
        >
          ({inchesToCm(guide.gusset)} ซม)
        </text>
      )}
    </svg>
  );
}

function GuidePrice({ guide, price }) {
  if (price == null) return null;

  const amount = Number(price).toLocaleString('th-TH', { maximumFractionDigits: 2 });
  // Place the price below all swatch rows in the image's 2000px coordinates.
  const swatchRows = Math.ceil(guide.colors.length / 6);
  const priceY = 432 + (swatchRows - 1) * 80;

  return (
    <svg
      viewBox="0 0 2000 2000"
      className="pointer-events-none absolute inset-0 h-full w-full select-none"
      role="img"
      aria-label={`฿${amount} / ใบ (ใบเปล่าไม่รวมค่าสกรีน)`}
      focusable="false"
    >
      <text x="90" y={priceY} fontFamily="inherit">
        <tspan fill="#f58220" fontSize="56" fontWeight="700">฿{amount}</tspan>
        <tspan dx="14" fill="#111111" fontSize="44" fontWeight="400">/ ใบ</tspan>
        <tspan dx="16" fill="#b0b0b0" fontSize="36" fontWeight="400">(ใบเปล่าไม่รวมค่าสกรีน)</tspan>
      </text>
    </svg>
  );
}

export default function ProductSizeGuide({ products, index, setIndex, inline = false }) {
  const [guideSlot, setGuideSlot] = useState(null);
  const [direction, setDirection] = useState(0);
  const section = useRef(null);
  const moving = useRef(false);
  const touchStart = useRef(null);
  const guide = guides[index];
  const visibleGuides = [-1, 0, 1].map((offset) => ({
    guide: guides[(index + offset + guides.length) % guides.length],
    offset,
  }));

  useEffect(() => {
    if (!inline) setGuideSlot(document.getElementById('size-guide-slot'));
  }, [inline]);

  useEffect(() => {
    if (inline) return;
    let frame;
    const scrollToGuide = () => {
      if (window.location.hash !== '#size-guide' || section.current?.closest('.section-deck[data-active]')) return;
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        section.current?.scrollIntoView({ behavior: 'instant', block: 'start' });
      });
    };
    const onHashChange = () => {
      if (!document.querySelector('.initial-loader')) scrollToGuide();
    };

    window.addEventListener('noosol:loader-complete', scrollToGuide);
    window.addEventListener('hashchange', onHashChange);
    onHashChange();

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('noosol:loader-complete', scrollToGuide);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [inline]);

  function move(nextDirection) {
    if (moving.current) return;
    moving.current = true;
    setDirection(nextDirection);
  }

  function finishMove(event) {
    if (event.target !== event.currentTarget || !direction) return;
    setIndex((current) => (current + direction + guides.length) % guides.length);
    setDirection(0);
    moving.current = false;
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  function handleTouchEnd(event) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const end = event.changedTouches[0];
    const distanceX = end.clientX - start.x;
    const distanceY = end.clientY - start.y;
    if (Math.abs(distanceX) > 48 && Math.abs(distanceX) > Math.abs(distanceY) * 1.25) {
      move(distanceX < 0 ? 1 : -1);
    }
  }

  const content = (
    <section
      id={inline ? undefined : 'size-guide'}
      ref={section}
      aria-label="ภาพขนาดถุงเทียบกระดาษ A4"
      aria-roledescription="ชุดภาพเลื่อน"
      className="relative mx-auto grid max-w-5xl scroll-mt-24 grid-cols-2 gap-3 sm:block sm:px-16 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-400"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <div
        className="col-span-2 aspect-[2000/1892] overflow-hidden bg-white"
        style={{ touchAction: 'pan-y pinch-zoom' }}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => { touchStart.current = null; }}
      >
        <div
          className="size-guide-track flex aspect-square w-full"
          data-direction={direction}
          onAnimationEnd={finishMove}
        >
          {visibleGuides.map(({ guide: item, offset }) => (
            <div key={item.code} className="relative h-full w-full shrink-0" aria-hidden={offset !== 0}>
              <Image
                src={item.src}
                width={1600}
                height={1600}
                sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1072px) calc(100vw - 176px), 896px"
                alt={offset === 0 ? `NO.${item.code} ${item.category} กว้าง ${item.width} นิ้ว (${inchesToCm(item.width)} ซม) สูง ${item.height} นิ้ว (${inchesToCm(item.height)} ซม)${item.gusset ? ` ขยาย ${item.gusset} นิ้ว (${inchesToCm(item.gusset)} ซม)` : ''} เทียบกับกระดาษ A4 ขนาด 21 × 29.7 ซม.` : ''}
                className="aspect-square w-full select-none object-contain"
                loading="lazy"
                draggable={false}
              />
              <GuideDimensions guide={item} />
              <GuidePrice guide={item} price={products.find((product) => product.code === item.code)?.retail} />
              <MovablePaper key={offset} active={offset === 0 && !direction} />
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => move(-1)}
        aria-label="ดูภาพเทียบขนาดรุ่นก่อนหน้า"
        aria-disabled={direction !== 0}
        className="justify-self-end z-10 flex h-11 w-11 sm:absolute sm:left-0 sm:top-1/2 sm:-translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 text-ink shadow-md transition-colors hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 sm:h-12 sm:w-12"
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="m14 6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label="ดูภาพเทียบขนาดรุ่นถัดไป"
        aria-disabled={direction !== 0}
        className="justify-self-start z-10 flex h-11 w-11 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 items-center justify-center rounded-full border border-line bg-white/95 text-ink shadow-md transition-colors hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 sm:h-12 sm:w-12"
      >
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="m10 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        ภาพ {index + 1} จาก {guides.length} รุ่น {guide.code}
      </p>
      <style jsx>{`
        .size-guide-track {
          transform: translateX(-100%);
        }
        .size-guide-track[data-direction='1'] {
          animation: size-guide-next 360ms cubic-bezier(0.22, 0.68, 0, 1) both;
        }
        .size-guide-track[data-direction='-1'] {
          animation: size-guide-previous 360ms cubic-bezier(0.22, 0.68, 0, 1) both;
        }
        @keyframes size-guide-next {
          from { transform: translateX(-100%); }
          to { transform: translateX(-200%); }
        }
        @keyframes size-guide-previous {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .size-guide-track[data-direction] {
            animation-duration: 1ms;
          }
        }
      `}</style>
    </section>
  );

  return guideSlot ? createPortal(content, guideSlot) : content;
}
