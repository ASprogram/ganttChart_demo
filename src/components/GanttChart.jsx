import React from 'react';
import './GanttChart.css';

const GanttChart = ({ tasks, onTaskClick }) => {
  // Helper to get date range
  const getMinDate = () => {
    if (tasks.length === 0) return new Date();
    return new Date(Math.min(...tasks.map(t => new Date(t.start))));
  };

  const getMaxDate = () => {
    if (tasks.length === 0) return new Date();
    return new Date(Math.max(...tasks.map(t => new Date(t.end))));
  };

  const minDate = getMinDate();
  const maxDate = getMaxDate();

  // Add buffer days
  minDate.setDate(minDate.getDate() - 2);
  maxDate.setDate(maxDate.getDate() + 5);

  const dates = [];
  let currentDate = new Date(minDate);
  while (currentDate <= maxDate) {
    dates.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }

  const getTaskStyle = (task) => {
    const startDate = new Date(task.start);
    const endDate = new Date(task.end);

    // Calculate offset from minDate
    const dayWidth = 60; // px
    const offsetDays = (startDate - minDate) / (1000 * 60 * 60 * 24);
    const durationDays = (endDate - startDate) / (1000 * 60 * 60 * 24) + 1; // +1 to include end day

    return {
      left: `${offsetDays * dayWidth}px`,
      width: `${durationDays * dayWidth}px`
    };
  };

  return (
    <div className="gantt-wrapper">
      <div className="gantt-legend">
        <div className="legend-item">
          <div className="legend-color legend-completed"></div>
          <span>Completed (Light Blue)</span>
        </div>
        <div className="legend-item">
          <div className="legend-color legend-uncompleted"></div>
          <span>Uncompleted (Dark Blue)</span>
        </div>
      </div>
      <div className="gantt-chart">
        <div className="gantt-header">
          <div className="gantt-sidebar-header">Task Name</div>
          <div className="gantt-timeline-header">
            {dates.map((date, index) => (
              <div key={index} className="gantt-date-header">
                <span className="gantt-date-text">
                  {date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit' })}
                  <br />
                  <span className="gantt-day">
                    ({date.toLocaleDateString('en-US', { weekday: 'short' })})
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="gantt-body">
          {tasks.map(task => (
            <div key={task.id} className="gantt-row">
              <div className="gantt-sidebar-item">{task.name}</div>
              <div className="gantt-timeline-row">
                {/* Grid lines */}
                {dates.map((_, index) => (
                  <div key={index} className="gantt-grid-cell"></div>
                ))}

                {/* Task Bar */}
                <div
                  className="gantt-task-bar"
                  style={getTaskStyle(task)}
                  title={`${task.name}: ${task.start} to ${task.end}`}
                  onClick={() => onTaskClick && onTaskClick(task)}
                >
                  <div className="gantt-task-progress" style={{ width: `${task.progress}%` }}></div>
                  <span className="gantt-task-label">{task.name}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GanttChart;
