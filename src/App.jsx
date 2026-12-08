import { PlatformProvider } from './context/PlatformContext';
import { usePlatform } from './context/usePlatform';
import { RoleSwitcherBar } from './components/RoleSwitcherBar';
import { AuthPortal } from './components/AuthPortal';
import { AuthModal } from './components/AuthModal';
import { ToastStack } from './components/Toast';
import { CitizenLayout } from './portals/citizen/CitizenLayout';
import { ReviewLayout } from './portals/review/ReviewLayout';
import { DepartmentLayout } from './portals/department/DepartmentLayout';
import { CoordinationLayout } from './portals/coordination/CoordinationLayout';

function ActiveRoleView() {
  const { currentUser, activeRole } = usePlatform();

  if (!currentUser) {
    return (
      <>
        <AuthPortal />
        <ToastStack />
      </>
    );
  }

  return (
    <>
      <RoleSwitcherBar />
      {activeRole === 'citizen' && <CitizenLayout />}
      {activeRole === 'review' && <ReviewLayout />}
      {activeRole === 'department' && <DepartmentLayout />}
      {activeRole === 'coordination' && <CoordinationLayout />}
      <AuthModal />
      <ToastStack />
    </>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <ActiveRoleView />
    </PlatformProvider>
  );
}
