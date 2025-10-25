import React, { useEffect, useState } from "react";
import { Modal, Button, Form, Spinner } from "react-bootstrap";

export interface Task {
  id: number;
  title: string;
  dueDate?: string;
  isCompleted: boolean;
}

export interface Project {
  id: number;
  title: string;
  description?: string;
  createdAt?: string;
  tasks?: Task[];
}

const Dashboard: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);

  const [newProject, setNewProject] = useState({ title: "", description: "" });
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const token = localStorage.getItem("token");

  const fetchProjects = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5275/api/projects", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch projects");
      setProjects(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // ---------------- Add Project ----------------
  const handleAddProject = async () => {
    if (!token) return;
    try {
      const res = await fetch("http://localhost:5275/api/projects", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json", 
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(newProject),
      });
      if (!res.ok) throw new Error("Failed to create project");
      setNewProject({ title: "", description: "" });
      setShowProjectModal(false);
      fetchProjects();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // ---------------- Add Task ----------------
  const handleAddTask = async () => {
    if (!token || !selectedProject) return;
    try {
      const res = await fetch(
        `http://localhost:5275/api/projects/${selectedProject.id}/tasks`,
        {
          method: "POST",
          headers: { 
            "Content-Type": "application/json", 
            Authorization: `Bearer ${token}` 
          },
          body: JSON.stringify({ title: newTaskTitle }),
        }
      );
      if (!res.ok) throw new Error("Failed to add task");
      setNewTaskTitle("");
      setShowTaskModal(false);
      fetchProjects();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // ---------------- Toggle Task Completion ----------------
  const handleToggleTask = async (projectId: number, task: Task) => {
    if (!token) return;
    try {
      const res = await fetch(
        `http://localhost:5275/api/projects/${projectId}/tasks/${task.id}`,
        {
          method: "PUT",
          headers: { 
            "Content-Type": "application/json", 
            Authorization: `Bearer ${token}` 
          },
          body: JSON.stringify({ isCompleted: !task.isCompleted }),
        }
      );
      if (!res.ok) throw new Error("Failed to update task");
      fetchProjects();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // ---------------- Delete Task ----------------
  const handleDeleteTask = async (projectId: number, taskId: number) => {
    if (!token) return;
    try {
      const res = await fetch(
        `http://localhost:5275/api/projects/${projectId}/tasks/${taskId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      if (!res.ok) throw new Error("Failed to delete task");
      fetchProjects();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="container py-5">
      {/* Header */}
      <div
        className="p-4 mb-4 rounded-4 text-white text-center"
        style={{
          background: "linear-gradient(135deg, #007bff, #6610f2)",
          boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
        }}
      >
        <h2 className="fw-bold mb-1">📁 Your Projects</h2>
        <p className="mb-0 opacity-75">Manage projects and track tasks easily</p>
      </div>

      <div className="text-end mb-4">
        <Button
          variant="primary"
          className="fw-semibold px-4 rounded-pill shadow-sm"
          onClick={() => setShowProjectModal(true)}
        >
          + Add Project
        </Button>
      </div>

      {loading && (
        <div className="text-center my-5">
          <Spinner animation="border" variant="primary" />
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row">
        {projects.map((project) => (
          <div key={project.id} className="col-md-4 mb-4">
            <div
              className="card border-0 shadow-sm h-100 rounded-4"
              style={{ cursor: "pointer", transition: "0.3s" }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(-4px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
              }}
              onClick={() => {
                setSelectedProject(project);
                setShowTaskModal(true);
              }}
            >
              <div className="card-body">
                <h5 className="card-title fw-bold text-primary mb-2">{project.title}</h5>
                <p className="card-text text-secondary small">{project.description}</p>

                {project.tasks && project.tasks.length > 0 && (
                  <ul className="list-group list-group-flush mt-3">
                    {project.tasks.map((task) => (
                      <li
                        key={task.id}
                        className="list-group-item d-flex justify-content-between align-items-center small"
                        style={{
                          backgroundColor: task.isCompleted ? "#f0f8ff" : "#ffffff",
                        }}
                      >
                        <span
                          style={{
                            textDecoration: task.isCompleted ? "line-through" : "none",
                            color: task.isCompleted ? "#6c757d" : "#212529",
                            cursor: "pointer",
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleTask(project.id, task);
                          }}
                        >
                          {task.title}
                        </span>
                        <Button
                          size="sm"
                          variant="outline-danger"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTask(project.id, task.id);
                          }}
                        >
                          ✕
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add Project Modal */}
      <Modal show={showProjectModal} onHide={() => setShowProjectModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add New Project</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                value={newProject.title}
                onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                placeholder="Enter project title"
              />
            </Form.Group>
            <Form.Group>
              <Form.Label>Description</Form.Label>
              <Form.Control
                type="text"
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                placeholder="Enter short description"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowProjectModal(false)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleAddProject}>
            Add Project
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Add Task Modal */}
      <Modal show={showTaskModal} onHide={() => setShowTaskModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Task to {selectedProject?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Task Title</Form.Label>
              <Form.Control
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Enter task title"
              />
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowTaskModal(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleAddTask}>
            Add Task
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default Dashboard;
