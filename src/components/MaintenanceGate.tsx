import { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { usePlatformSettings } from "@/hooks/usePlatformSettings";
import { useAuth } from "@/hooks/useAuth";
import LaunchingSoon from "@/pages/LaunchingSoon";

/**
 * Blocks the public site only when maintenance mode is explicitly enabled in the database.
 * Does NOT block initial page render with null while loading, preventing blank screens.
 * Admins and super admins always see the site. /admin/* routes always pass through.
 */
const MaintenanceGate = ({ children }: { children: ReactNode }) => {
  const { data, loading } = usePlatformSettings();
  const { isAdmin, isSuperAdmin, loading: authLoading } = useAuth();
  const loc = useLocation();

  const isAdminRoute = loc.pathname.startsWith("/admin");

  // Admin routes always pass through immediately
  if (isAdminRoute) return <>{children}</>;

  // While loading, render the public site immediately (zero blank screen delay).
  // Once loaded, if maintenance is NOT enabled, keep rendering.
  if (loading || !data?.maintenance_enabled) return <>{children}</>;

  // If maintenance IS enabled, allow admins through once auth check is complete
  if (!authLoading && (isAdmin || isSuperAdmin)) return <>{children}</>;

  // If maintenance IS enabled and user is not an admin, show the launching soon / maintenance screen
  return (
    <LaunchingSoon
      title={data.maintenance_title}
      message={data.maintenance_message}
      launchAt={data.launch_at}
    />
  );
};

export default MaintenanceGate;
