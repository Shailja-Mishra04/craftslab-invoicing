import { useAppStore } from "../store/appStore";
import Sidebar from "../components/sidebar/Sidebar";
import ProjectWorkspace from "../pages/ProjectWorkspace";
import SettingsPage from "../pages/SettingsPage";

export default function AppLayout() {
  const { activeTab, sidebarOpen } = useAppStore();

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      {/* Sidebar */}
      <div
        className={`transition-all duration-300 ${
          sidebarOpen ? "w-72" : "w-20"
        }`}
      >
        <Sidebar />
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === "settings" ? (
          <SettingsPage />
        ) : (
          <ProjectWorkspace />
        )}
      </main>
    </div>
  );
}