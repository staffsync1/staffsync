import React from 'react';

const VideoSection = () => (
  <section className="bg-paper px-5 pb-24 sm:px-6">
    <div className="reveal relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-line bg-ink">
      <video
        className="block h-[46vh] min-h-[320px] w-full object-cover sm:h-[56vh]"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        poster="https://images.pexels.com/videos/3205674/free-video-3205674.jpg?auto=compress&cs=tinysrgb&w=1600"
      >
        <source
          src="https://videos.pexels.com/video-files/3205674/3205674-hd_1920_1080_25fps.mp4"
          type="video/mp4"
        />
      </video>

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-7 sm:p-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-clay-light">
          A day at work
        </p>
        <h2 className="mt-3 max-w-xl font-display text-[clamp(1.8rem,4vw,3rem)] leading-tight text-paper">
          Your team’s day, in one view.
        </h2>
        <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-paper/75">
          Who’s in, who’s out, what’s pending, what’s paid — StaffSync keeps the
          whole picture in one place so the people work stays human.
        </p>
      </div>

      <span className="absolute right-4 top-4 rounded-full bg-ink/60 px-3 py-1 text-[10.5px] font-medium text-paper/70 backdrop-blur">
        Footage via Pexels
      </span>
    </div>
  </section>
);

export default VideoSection;
