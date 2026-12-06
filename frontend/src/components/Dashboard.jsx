import GestureRecognition from './GestureRecognition';
import YouTubePlayer from './YouTubePlayer';
import GestureGuide from './GestureGuide';
import ActivityLog from './ActivityLog';
import CallAssistant from './CallAssistant';

export default function Dashboard({
  gestureProps,
  youtubeProps,
  callProps,
  activityLogs,
  onClearLogs,
  activeGesture,
}) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <div className="xl:col-span-7 space-y-5">
        <GestureRecognition {...gestureProps} />
        <YouTubePlayer {...youtubeProps} />
      </div>

      <div className="xl:col-span-5 space-y-5">
        <CallAssistant {...callProps} />
        <GestureGuide compact activeGesture={activeGesture} />
        <ActivityLog logs={activityLogs} onClear={onClearLogs} compact />
      </div>
    </div>
  );
}
