import { useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useAuth } from "./hooks/useAuth";
import { useProjects } from "./hooks/useProjects";
import { useTasks } from "./hooks/useTasks";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import { Sidebar } from "./components/Sidebar";
import { EmptyState } from "./components/EmptyState";
import { ProjectForm } from "./components/ProjectForm";
import { ProjectDetail } from "./components/ProjectDetail";
import { ProjectTask } from "./components/ProjectTask";
import { LoginForm } from "./components/LoginForm";
import { useTranslation } from "react-i18next";

export default function App() {
  const { t } = useTranslation();
  const { user, login, logout } = useAuth();

  // Hooks for project data scoped to the logged-in user.
  const {
    projects,
    addProject,
    updateProject,
    deleteProjectCascade,
    refetch: refetchProjects,
  } = useProjects(user?.id ?? null);

  // Local UI state: which project is currently selected (null = empty state),
  // and whether the create-project form is open.
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  // Derive the selected project object from projects + selectedId.
  const selected = projects.find((p) => p.id === selectedId) ?? null;

  // Tasks hook follows the selected project; when selectedId is null it clears tasks.
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    refetch: refetchTasks,
  } = useTasks(selectedId);

  return (
    <div className="flex flex-col min-h-screen">
      {!user ? (
        // Not authenticated: show login form.
        <main className="h-screen my-8 flex flex-col gap-8">
          <div className="mt-24 text-center w-2/3 mx-auto">
            <h2 className="text-xl font-bold text-stone-500 my-4">
              {t("app.login")}
            </h2>
          </div>
          <LoginForm onLogin={login} />
        </main>
      ) : (
        <>
          <Header
            username={user.username}
            onLogout={() => {
              logout();
              setSelectedId(null);
              setShowForm(false);
            }}
          />
          <main className="flex-1 my-8 flex gap-8">
            <Sidebar
              projects={projects}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onCreate={() => {
                setShowForm(true);
              }}
            />
            <div className="flex-1">
              {showForm ? (
                // Create project form is open.
                <ProjectForm
                  onSave={async (p) => {
                    /*
                      Using spread operator to copy all properties of p and
                      adds an additional userId prop.
                    */
                    try {
                      await addProject({ ...p, userId: user.id });
                      // After successful create: clear selection and close form,
                      // so EmptyState shows instead of auto-selecting the new project.
                      setSelectedId(null);
                      setShowForm(false);
                    } catch {
                      // On failure: keep form open, show error toast, no state change.
                      return;
                    }
                  }}
                  onCancel={() => setShowForm(false)}
                />
              ) : selected ? (
                // A project is selected: show detail + tasks.
                <>
                  <ProjectDetail
                    key={`project-detail-${selected.id}`}
                    project={selected}
                    tasksCount={tasks.length}
                    onDelete={async () => {
                      const deleted = await deleteProjectCascade(selected.id);
                      if (deleted) {
                        // Cascade succeeded: clear selection -> EmptyState.
                        setSelectedId(null);
                      } else {
                        // Cascade failed: keep selection, refetch to reconcile state.
                        await Promise.all([refetchProjects(), refetchTasks()]);
                      }
                    }}
                    onUpdate={(patch) => updateProject(selected.id, patch)}
                  />
                  <ProjectTask
                    key={`project-tasks-${selected.id}`}
                    tasks={tasks}
                    onAdd={addTask}
                    onUpdate={updateTask}
                    onDelete={deleteTask}
                  />
                </>
              ) : (
                // No project selected: show EmptyState with create button.
                <EmptyState
                  title={t("app.noProjectSelected")}
                  message={t("app.noProjectHint")}
                  action={
                    <button
                      className="px-4 py-2 text-xs md:text-base rounded-md bg-stone-700 text-stone-400 hover:bg-stone-600 hover:text-stone-100"
                      onClick={() => setShowForm(true)}
                    >
                      {t("app.createProject")}
                    </button>
                  }
                />
              )}
            </div>
          </main>
          <Footer />
        </>
      )}
      <ToastContainer
        position="top-right"
        autoClose={4000}
        closeOnClick
        pauseOnHover
      />
    </div>
  );
}
