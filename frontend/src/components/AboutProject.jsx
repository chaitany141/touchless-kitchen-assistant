import { Cpu, Lock, Layers, Video } from 'lucide-react';

const HIGHLIGHTS = [
  {
    title: 'Browser-Local Vision',
    description:
      'Hand landmarks and gesture recognition run in WebAssembly via MediaPipe Tasks Vision inside the browser.',
    icon: Cpu,
  },
  {
    title: 'Privacy by Design',
    description:
      'Webcam permission is requested only after user action, and video frames are never recorded or uploaded.',
    icon: Lock,
  },
  {
    title: 'Real Media & Call Controls',
    description:
      'Integrates with the official YouTube IFrame Player API and a browser-based WebRTC/VoIP call interface.',
    icon: Video,
  },
  {
    title: 'Modular Architecture',
    description:
      'React + Vite + Tailwind CSS frontend paired with a FastAPI + Pydantic backend for session and threshold configuration.',
    icon: Layers,
  },
];

export default function AboutProject() {
  return (
    <section className="max-w-4xl space-y-5">
      <div className="panel p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-semibold tracking-tight text-zinc-100">
            About Touchless Kitchen Assistant
          </h2>
          <span className="rounded-md border border-border bg-elevated px-2.5 py-0.5 font-mono text-[11px] text-zinc-400">
            React · MediaPipe WASM · FastAPI
          </span>
        </div>
        <p className="text-[13px] leading-relaxed text-zinc-300 max-w-3xl">
          Touchless Kitchen Assistant is a BE final-year engineering project designed to let cooks
          control instructional videos and browser-based calls without touching their device while
          handling ingredients, kneading dough, or washing vegetables.
        </p>
      </div>

      <div className="panel overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border">
          {HIGHLIGHTS.map(({ title, description, icon: Icon }) => (
            <div key={title} className="bg-surface p-5 space-y-2.5">
              <div className="h-8 w-8 rounded-lg bg-elevated border border-border flex items-center justify-center text-accent-text">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="text-[13px] font-semibold text-zinc-100">{title}</h3>
              <p className="text-[12px] leading-relaxed text-zinc-400">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
