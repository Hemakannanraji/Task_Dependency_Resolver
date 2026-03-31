import { useEffect, useMemo, useState } from "react";
import { fetchTasks } from "../services/taskService.js";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const startOfMonth = (date) => new Date(date.getFullYear(), date.getMonth(), 1);
const endOfMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0);
const startOfWeek = (date) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() - date.getDay());

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const load = async () => {
      const { data } = await fetchTasks();
      setTasks(data);
    };
    load();
  }, []);

  const tasksByDay = useMemo(() => {
    const map = new Map();
    tasks.forEach((task) => {
      if (!task.dueDate) return;
      const dateKey = new Date(task.dueDate).toDateString();
      const list = map.get(dateKey) || [];
      list.push(task);
      map.set(dateKey, list);
    });
    return map;
  }, [tasks]);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const gridStart = startOfWeek(monthStart);

  const days = [];
  for (let i = 0; i < 42; i += 1) {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + i);
    days.push(day);
  }

  const isSameMonth = (d) => d.getMonth() === currentDate.getMonth();
  const isToday = (d) => d.toDateString() === new Date().toDateString();

  const goPrev = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };

  const goNext = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  return (
    <div className="page">
      <section className="section">
        <div className="row row-wrap row-between gap-md">
          <div>
            <h1 className="section-title">Calendar</h1>
            <p className="subtitle text-small">
              Track task due dates across the month.
            </p>
          </div>
          <div className="row gap-sm">
            <button onClick={goPrev} className="btn btn-outline">
              Prev
            </button>
            <div className="pill">
              {currentDate.toLocaleString("default", { month: "long" })}{" "}
              {currentDate.getFullYear()}
            </div>
            <button onClick={goNext} className="btn btn-outline">
              Next
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="calendar-header">
          {weekDays.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>
        <div className="calendar-grid">
          {days.map((day) => {
            const tasksForDay = tasksByDay.get(day.toDateString()) || [];
            return (
              <div
                key={day.toISOString()}
                className={`calendar-cell ${isSameMonth(day) ? "" : "muted"}`}
              >
                <div className={`calendar-day ${isToday(day) ? "today" : ""}`}>
                  <span>{day.getDate()}</span>
                  {tasksForDay.length > 0 && (
                    <span className="count">{tasksForDay.length}</span>
                  )}
                </div>
                <div className="stack-sm">
                  {tasksForDay.slice(0, 2).map((task) => (
                    <div key={task._id} className="calendar-task" title={task.title}>
                      {task.title}
                    </div>
                  ))}
                  {tasksForDay.length > 2 && (
                    <p className="text-tiny text-muted">
                      +{tasksForDay.length - 2} more
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Calendar;
