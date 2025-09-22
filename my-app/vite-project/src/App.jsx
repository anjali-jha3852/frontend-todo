import { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const API_URL = "http://localhost:3000/api/v1";

  // Fetch all todos
  const fetchTodos = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_URL}/getTodos`);
      setTodos(res.data.data || []);
    } catch (err) {
      toast.error("Failed to fetch todos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // Add a new todo
  const addTodo = async () => {
    if (!title.trim() || !description.trim()) {
      toast.error("Title and description are required");
      return;
    }
    try {
      const res = await axios.post(`${API_URL}/createTodo`, {
        title,
        description,
      });
      console.log("Response:", res.data);
      toast.success("Todo added!");
      setTitle("");
      setDescription("");
      fetchTodos();
    } catch (err) {
      console.error("Axios Error:", err.response ? err.response.data : err);
      toast.error("Failed to add");
    }
  };

  // Delete a todo
  const deleteTodo = async (id) => {
    try {
      await axios.delete(`${API_URL}/deleteTodo/${id}`);
      toast.success("Todo deleted!");
      fetchTodos();
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  // Toggle completed locally (optional: extend backend later)
  const toggleCompleted = (id) => {
    setTodos((prev) =>
      prev.map((todo) =>
        todo._id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  // Filter and search todos
  const filteredTodos = todos
    .filter((todo) => {
      if (filter === "completed") return todo.completed;
      if (filter === "pending") return !todo.completed;
      return true;
    })
    .filter((todo) =>
      todo.title.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <div className="min-h-screen bg-gray-100 p-6 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-4">My Todo App ✅</h1>

      {/* Add Todo Form */}
      <div className="bg-white p-4 rounded-lg shadow-md w-full max-w-md mb-6">
        <input
          type="text"
          placeholder="Title"
          className="w-full border p-2 mb-2 rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Description"
          className="w-full border p-2 mb-2 rounded"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button
          onClick={addTodo}
          className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
        >
          Add Todo
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Search todos..."
          className="border p-2 rounded"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border p-2 rounded"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      {/* Todo List */}
      <div className="w-full max-w-md">
        {loading ? (
          <p className="text-gray-600">Loading...</p>
        ) : filteredTodos.length === 0 ? (
          <p className="text-gray-500">No todos found</p>
        ) : (
          <ul className="space-y-2">
            {filteredTodos.map((todo) => (
              <li
                key={todo._id}
                className="bg-white p-3 rounded shadow flex justify-between items-center"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={todo.completed || false}
                    onChange={() => toggleCompleted(todo._id)}
                  />
                  <span
                    className={`${
                      todo.completed ? "line-through text-gray-500" : ""
                    }`}
                  >
                    {todo.title} - {todo.description}
                  </span>
                </div>
                <button
                  onClick={() => deleteTodo(todo._id)}
                  className="text-red-500 hover:text-red-700"
                >
                  ❌
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ToastContainer />
    </div>
  );
}

export default App;
