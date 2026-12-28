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

const App = () => {
  const { t } = useTranslation();
  const { user, login, logout } = useAuth();
  const { projects, addProject, updateProject, deleteProject } = useProjects(
    user?.id ?? null,
  );
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

  const selected = projects.find((p) => p.id === selectedId) ?? null;
  const { tasks, addTask, updateTask, deleteTask } = useTasks(selectedId);

  if (!user) {
    return (
      <main className="h-screen my-8 flex flex-col gap-8">
        <div className="mt-24 text-center w-2/3 mx-auto">
          <h2 className="text-xl font-bold text-stone-500 my-4">
            {t("app.login")}
          </h2>
        </div>
        <LoginForm onLogin={login} />
        <ToastContainer
          position="top-right"
          autoClose={4000}
          closeOnClick
          pauseOnHover
        />
      </main>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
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
            setSelectedId(null);
          }}
        />
        <div className="flex-1">
          {showForm ? (
            <ProjectForm
              onSave={async (p) => {
                await addProject({ ...p, userId: user.id });
                setShowForm(false);
              }}
              onCancel={() => setShowForm(false)}
            />
          ) : selected ? (
            <>
              <ProjectDetail
                project={selected}
                tasksCount={tasks.length}
                onDelete={() => {
                  deleteProject(selected.id);
                  setSelectedId(null);
                }}
                onUpdate={(patch) => updateProject(selected.id, patch)}
              />
              <ProjectTask
                tasks={tasks}
                onAdd={addTask}
                onUpdate={updateTask}
                onDelete={deleteTask}
              />
            </>
          ) : (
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
      <ToastContainer
        position="top-right"
        autoClose={4000}
        closeOnClick
        pauseOnHover
      />
    </div>
  );
};
export default App;
