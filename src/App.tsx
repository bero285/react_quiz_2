import { useState, useEffect } from "react";
import "../index.css";
import emptyImage from "./assets/empty.png";
type todoType = {
  text: string;
  completed: boolean;
};

const loadFromLocalStorage = () => {
  const storedTodos = localStorage.getItem("todos");
  return storedTodos ? JSON.parse(storedTodos) : [];
};

const saveToLocalStorage = (todos: todoType[]) => {
  localStorage.setItem("todos", JSON.stringify(todos));
};

export default function TodoApp() {
  const [theme, setTheme] = useState("light");
  const [filter, setFilter] = useState("all");
  const [todos, setTodos] = useState<todoType[]>(() => loadFromLocalStorage());
  const [newTodo, setNewTodo] = useState("");
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editedTodo, setEditedTodo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    saveToLocalStorage(todos);
  }, [todos]);

  const handleAddTodo = () => {
    if (newTodo.trim() !== "") {
      setTodos([...todos, { text: newTodo.trim(), completed: false }]);
      setNewTodo("");
      setIsDialogOpen(false);
    }
  };

  const handleDeleteTodo = (index: number) => {
    setTodos(todos.filter((_: any, i: number) => i !== index));
  };

  const handleEditTodo = (index: number) => {
    setEditIndex(index);
    setEditedTodo(todos[index].text);
  };

  const handleSaveEdit = () => {
    if (editIndex !== null && editedTodo.trim() !== "") {
      const updatedTodos = [...todos];
      updatedTodos[editIndex].text = editedTodo.trim();
      setTodos(updatedTodos);
      setEditIndex(null);
      setEditedTodo("");
    }
  };

  const handleToggleComplete = (index: number) => {
    setTodos(
      todos.map((todo: todoType, i: number) =>
        i === index ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const filteredTodos = todos
    .filter((todo: todoType) => {
      if (filter === "complete") return todo.completed;
      if (filter === "incomplete") return !todo.completed;
      return true;
    })
    .filter((todo) =>
      todo.text.toLowerCase().includes(searchQuery.toLowerCase())
    );

  return (
    <div className={`app ${theme}`}>
      <div className="header">
        <input
          type="text"
          className="search-input"
          placeholder="Search todos"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <select
          className="filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All</option>
          <option value="complete">Complete</option>
          <option value="incomplete">Incomplete</option>
        </select>
        <button
          className="theme-toggle"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>
      </div>

      <div className="todo-container">
        {filteredTodos.length > 0 ? (
          <ul className="todo-list">
            {filteredTodos.map((todo, index) => (
              <li key={index} className="todo-item">
                <input
                  type="checkbox"
                  className="todo-checkbox"
                  checked={todo.completed}
                  onChange={() => handleToggleComplete(index)}
                />
                {editIndex === index ? (
                  <input
                    type="text"
                    className="todo-edit-input"
                    value={editedTodo}
                    onChange={(e) => setEditedTodo(e.target.value)}
                  />
                ) : (
                  <span
                    className={`todo-text ${todo.completed ? "completed" : ""}`}
                  >
                    {todo.text}
                  </span>
                )}
                <div className="todo-actions">
                  {editIndex === index ? (
                    <button className="icon-button" onClick={handleSaveEdit}>
                      💾
                    </button>
                  ) : (
                    <>
                      <button
                        className="icon-button"
                        onClick={() => handleEditTodo(index)}
                      >
                        ✏️
                      </button>
                      <button
                        className="icon-button"
                        onClick={() => handleDeleteTodo(index)}
                      >
                        🗑️
                      </button>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <img src={emptyImage} alt="Empty" />
            <p>Empty...</p>
          </div>
        )}
      </div>

      <button className="fab" onClick={() => setIsDialogOpen(true)}>
        +
      </button>

      {isDialogOpen && (
        <div className="dialog-overlay" onClick={() => setIsDialogOpen(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-title">NEW NOTE</div>
            <div className="dialog-content">
              <input
                type="text"
                className="dialog-input"
                placeholder="Input your note..."
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddTodo()}
              />
            </div>
            <div className="dialog-actions">
              <button
                className="button button-outlined"
                onClick={() => setIsDialogOpen(false)}
              >
                CANCEL
              </button>
              <button
                className="button button-contained"
                onClick={handleAddTodo}
              >
                APPLY
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
