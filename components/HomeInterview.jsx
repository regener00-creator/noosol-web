'use client';

import { useRef, useState } from 'react';

const embedUrl = 'https://www.youtube-nocookie.com/embed/n5QYXR2rxgo?start=2&autoplay=1&playsinline=1';

export default function HomeInterview() {
  const [playing, setPlaying] = useState(false);
  const player = useRef(null);

  return (
    <div id="interview" className="relative aspect-video w-full overflow-hidden rounded-xl bg-neutral-900 sm:rounded-2xl">
      {playing ? (
        <iframe
          ref={(frame) => {
            if (frame && frame !== player.current) frame.focus();
            player.current = frame;
          }}
          className="absolute inset-0 h-full w-full"
          src={embedUrl}
          title="บทสัมภาษณ์ NOOSOL จากผู้ผลิตกระเป๋าผ้าสู่ค้าปลีก"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          aria-label="เล่นคลิปบทสัมภาษณ์ NOOSOL"
          onClick={() => setPlaying(true)}
          className="absolute inset-0 grid h-full w-full place-items-center focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white"
        >
          <img
            src="https://i.ytimg.com/vi/n5QYXR2rxgo/hqdefault.jpg"
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span aria-hidden="true" className="relative grid h-9 w-14 sm:h-12 sm:w-20 place-items-center rounded-xl bg-[#e40016] text-xl text-white shadow-lg">▶</span>
        </button>
      )}
    </div>
  );
}
