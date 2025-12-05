import { useState, useEffect } from 'react'
import GanttChart from './components/GanttChart'
import TaskForm from './components/TaskForm'
import Login from './components/Login'
import { auth, db } from './firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import './App.css'

function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        setUser(currentUser);
        if (currentUser) {
          // Load tasks from Firestore
          const docRef = doc(db, "users", currentUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setTasks(docSnap.data().tasks || []);
          } else {
            // Initialize with default tasks if new user
            const defaultTasks = [
              {
                id: 1,
                name: 'Project Planning',
                start: '2023-10-01',
                end: '2023-10-05',
                progress: 100,
                dependencies: []
              },
              {
                id: 2,
                name: 'Design Phase',
                start: '2023-10-06',
                end: '2023-10-12',
                progress: 50,
                dependencies: [1]
              },
              {
                id: 3,
                name: 'Implementation',
                start: '2023-10-13',
                end: '2023-10-25',
                progress: 0,
                dependencies: [2]
              }
            ];
            setTasks(defaultTasks);
            await setDoc(docRef, { tasks: defaultTasks });
          }
        } else {
          setTasks([]);
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const saveTasksToFirestore = async (newTasks) => {
    if (user) {
      await setDoc(doc(db, "users", user.uid), { tasks: newTasks });
    }
  };

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTask, setCurrentTask] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleAddTask = () => {
    setCurrentTask(null);
    setIsModalOpen(true);
  };

  const handleEditTask = (task) => {
    setCurrentTask(task);
    setIsModalOpen(true);
  };

  const handleSaveTask = async (task) => {
    setSaving(true);
    let newTasks;
    if (task.id) {
      // Update existing
      newTasks = tasks.map(t => t.id === task.id ? task : t);
    } else {
      // Add new
      const newId = Math.max(...tasks.map(t => t.id), 0) + 1;
      newTasks = [...tasks, { ...task, id: newId }];
    }
    setTasks(newTasks);
    await saveTasksToFirestore(newTasks);
    setSaving(false);
    setIsModalOpen(false);
  };

  const handleDeleteTask = async (taskId) => {
    setSaving(true);
    const newTasks = tasks.filter(t => t.id !== taskId);
    setTasks(newTasks);
    await saveTasksToFirestore(newTasks);
    setSaving(false);
    setIsModalOpen(false);
  };

  const handleLogout = () => {
    signOut(auth);
  };

  if (loading) return <div className="app-container">Loading...</div>;

  if (!user) {
    return (
      <div className="app-container">
        <header className="app-header">
          <h1>Gantt Chart</h1>
        </header>
        <Login />
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Gantt Chart</h1>
        <div className="user-info">
          <span>{user.displayName}</span>
          {saving && <span style={{ marginRight: '10px', color: '#666' }}>Saving...</span>}
          <button onClick={handleLogout} className="btn-logout" disabled={saving}>Logout</button>
          <button onClick={handleAddTask} className="btn-add" disabled={saving}>Add Task</button>
        </div>
      </header>
      <main>
        <div className="gantt-container">
          <GanttChart tasks={tasks} onTaskClick={handleEditTask} />
        </div>
      </main>

      {isModalOpen && (
        <TaskForm
          initialTask={currentTask}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
          onCancel={() => setIsModalOpen(false)}
        />
      )}
    </div>
  )
}

export default App
