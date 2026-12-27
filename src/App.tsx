import { HomeScreen } from './components/HomeScreen';
import { StartScreen } from './components/StartScreen';
import { AppDock } from './components/ui/AppDock';
import { PhoneFrame } from './components/ui/PhoneFrame';
import { StatusBar } from './components/ui/StatusBar';
import { useBatteryLoop } from './features/battery/useBatteryLoop';
import { MapView } from './features/map/MapView';
import { InterruptionBanner } from './features/notifications/InterruptionBanner';
import { NotificationsView } from './features/notifications/NotificationsView';
import { ResultScreen } from './features/result/ResultScreen';
import { WalkView } from './features/walk/WalkView';
import { useGameStore } from './store/gameStore';

function GameContent() {
  const activeApp = useGameStore((s) => s.activeApp);

  switch (activeApp) {
    case 'map':
      return <MapView />;
    case 'walk':
      return <WalkView />;
    case 'notifications':
      return <NotificationsView />;
    case 'home':
    default:
      return <HomeScreen />;
  }
}

export function App() {
  useBatteryLoop();
  const screen = useGameStore((s) => s.screen);

  return (
    <PhoneFrame>
      <StatusBar />
      {screen === 'start' && <StartScreen />}
      {screen === 'game' && (
        <>
          <InterruptionBanner />
          <div className="flex flex-1 flex-col overflow-hidden">
            <GameContent />
          </div>
          <AppDock />
        </>
      )}
      {screen === 'result' && <ResultScreen />}
    </PhoneFrame>
  );
}

export default App;
