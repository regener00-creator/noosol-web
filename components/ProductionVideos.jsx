import LazyVideo from './LazyVideo';

const showcaseVideos = ['K1-h264.mp4', 'K2-h264.mp4', 'K3-h264.mp4', 'K4-h264.mp4'];

export default function ProductionVideos({ mobile = false, home = false, children }) {
  const files = showcaseVideos.slice(0, home ? 3 : mobile ? 3 : showcaseVideos.length);
  return (
    <div className={home ? "home-video-row" : "service-opening-videos"}>
      {children}
      {files.map((file, index) => (
        <LazyVideo
          key={file}
          src={`/videos/${file}`}
          mobileSrc={`/videos/${file.replace('-h264.mp4', '-mobile.mp4')}`}
          poster={`/videos/${file.replace('.mp4', '-poster.jpg')}`}
          aria-label={`วิดีโอผลงานการผลิต NOOSOL คลิปที่ ${index + 1}`}
          className={`${home ? "hidden md:block" : "block"} aspect-[9/16] w-full rounded-2xl bg-black object-cover`}
        />
      ))}
    </div>
  );
}
