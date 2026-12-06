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
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-3">
        <h2 className="text-base font-semibold text-slate-100">
          About Touchless Kitchen Assistant
        </h2>
        <p className="text-xs leading-relaxed text-slate-300">
          Touchless Kitchen Assistant is a BE final-year engineering project designed to let cooks
          control instructional videos and browser-based calls without touching their device while
          handling ingredients, kneading dough, or washing vegetables.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {HIGHLIGHTS.map(({ title, description, icon: Icon }) => (
          <div
            key={title}
            className="rounded-2xl border border-border bg-surface p-5 shadow-sm space-y-2"
          >
            <div className="h-9 w-9 rounded-xl bg-accent-soft border border-accent/25 flex items-center justify-center text-accent">
              <Icon className="h-4 w-4" />
            </div>
            <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
            <p className="text-xs leading-relaxed text-slate-400">{description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
