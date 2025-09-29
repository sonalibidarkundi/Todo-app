# 🧩 Component Documentation

## Overview

This document provides detailed information about all React components in the Todo Application, including their props, state, methods, and usage examples.

## Component Hierarchy

```
App
└── TodoApp
    ├── TodoForm
    ├── TodoList (conditional)
    │   └── Todo
    └── KanbanBoard (conditional)
        ├── KanbanColumn
        └── TodoCard
```

## App Component

### Description
The root component of the React application that renders the main TodoApp component.

### File Location
`client/src/App.js`

### Code
```jsx
import React from 'react';
import TodoApp from './components/TodoApp';
import './EnhancedApp.css';

function App() {
  return (
    <div className="App">
      <TodoApp />
    </div>
  );
}

export default App;
```

### Props
None

### Styling
- Uses `EnhancedApp.css` for global styles
- Main container with class `App`

## TodoApp Component

### Description
The main application component that manages todo state, Socket.IO connections, and view switching between list and Kanban modes.

### File Location
`client/src/components/TodoApp.jsx`

### Props
None

### State
- `todos` (Array): Array of todo objects
- `view` (String): Current view mode ('list' or 'kanban')
- `filter` (String): Current filter mode ('all', 'active', 'completed')

### Methods

#### useEffect Hook
Handles Socket.IO connection and event listeners:
- Connects to Socket.IO server
- Sets up event listeners for real-time updates
- Loads initial todos from server
- Cleans up connection on unmount

#### addTodo(todoText, priority = 'medium')
Adds a new todo to the application.

**Parameters:**
- `todoText` (String): The text content of the todo
- `priority` (String): Priority level ('low', 'medium', 'high')

**Returns:** void

#### toggleTodo(id)
Toggles the completion status of a todo.

**Parameters:**
- `id` (Number): The ID of the todo to toggle

**Returns:** void

#### deleteTodo(id)
Deletes a todo from the application.

**Parameters:**
- `id` (Number): The ID of the todo to delete

**Returns:** void

#### updateTodoStatus(id, status)
Updates the status of a todo (used in Kanban view).

**Parameters:**
- `id` (Number): The ID of the todo to update
- `status` (String): New status for the todo

**Returns:** void

### Socket.IO Events

#### Emitted Events
- `addTodo` - When a new todo is added
- `toggleTodo` - When a todo is toggled
- `updateStatus` - When todo status is updated
- `deleteTodo` - When a todo is deleted

#### Listened Events
- `loadTodos` - Receives initial todos from server
- `todoAdded` - Receives new todos from other clients
- `todoUpdated` - Receives updated todos from other clients
- `todoDeleted` - Receives deleted todo IDs from other clients

### Computed Values

#### filteredTodos
Filters todos based on the current filter state.

```javascript
const filteredTodos = todos.filter(todo => {
  if (filter === 'active') return !todo.completed;
  if (filter === 'completed') return todo.completed;
  return true;
});
```

#### completedCount
Number of completed todos.

```javascript
const completedCount = todos.filter(todo => todo.completed).length;
```

#### totalCount
Total number of todos.

```javascript
const totalCount = todos.length;
```

### Render Structure
```jsx
<div className="todo-app">
  <header className="todo-header">
    <h1>📝 Todo App</h1>
    <div className="todo-stats">
      {/* Statistics display */}
    </div>
  </header>

  <TodoForm onAddTodo={addTodo} />

  <div className="todo-controls">
    {/* View toggle and filter controls */}
  </div>

  {view === 'list' ? (
    <div className="todo-list-container">
      {/* Todo list view */}
    </div>
  ) : (
    <KanbanBoard
      todos={filteredTodos}
      onToggle={toggleTodo}
      onDelete={deleteTodo}
      onStatusChange={updateTodoStatus}
    />
  )}
</div>
```

### Styling
- Uses `TodoApp.css` for component-specific styles
- Uses `Todo.css` for shared todo styles
- Main container class: `todo-app`

## TodoForm Component

### Description
Form component for adding new todos with priority selection.

### File Location
`client/src/components/TodoForm.jsx`

### Props
- `onAddTodo` (Function): Callback function to handle new todo creation

### State
- `text` (String): Input text for the new todo
- `priority` (String): Selected priority level

### Methods

#### handleSubmit(event)
Handles form submission to add a new todo.

**Parameters:**
- `event` (Event): Form submit event

**Returns:** void

#### handleTextChange(event)
Updates the text state when input changes.

**Parameters:**
- `event` (Event): Input change event

**Returns:** void

#### handlePriorityChange(event)
Updates the priority state when select changes.

**Parameters:**
- `event` (Event): Select change event

**Returns:** void

### Render Structure
```jsx
<form className="todo-form" onSubmit={handleSubmit}>
  <div className="input-group">
    <input
      type="text"
      value={text}
      onChange={handleTextChange}
      placeholder="Add a new todo..."
      required
    />
    <select
      value={priority}
      onChange={handlePriorityChange}
    >
      <option value="low">Low</option>
      <option value="medium">Medium</option>
      <option value="high">High</option>
    </select>
  </div>
  <button type="submit">Add Todo</button>
</form>
```

## KanbanBoard Component

### Description
Visual Kanban board component for drag-and-drop task management.

### File Location
`client/src/components/KanbanBoard.jsx`

### Props
- `todos` (Array): Array of todo objects to display
- `onToggle` (Function): Callback for toggling todo completion
- `onDelete` (Function): Callback for deleting todos
- `onStatusChange` (Function): Callback for updating todo status

### State
- `columns` (Object): Kanban columns configuration

### Methods

#### getTodosByStatus(status)
Filters todos by their status.

**Parameters:**
- `status` (String): Status to filter by

**Returns:** Array of todos with the specified status

#### handleDragEnd(result)
Handles the end of a drag operation in the Kanban board.

**Parameters:**
- `result` (Object): React Beautiful DnD result object

**Returns:** void

### Render Structure
```jsx
<div className="kanban-board">
  <DragDropContext onDragEnd={handleDragEnd}>
    <div className="kanban-columns">
      {Object.entries(columns).map(([status, column]) => (
        <KanbanColumn
          key={status}
          status={status}
          title={column.title}
          todos={getTodosByStatus(status)}
          onToggle={onToggle}
          onDelete={onDelete}
          onStatusChange={onStatusChange}
        />
      ))}
    </div>
  </DragDropContext>
</div>
```

### Dependencies
- `react-beautiful-dnd` for drag and drop functionality

## Todo Component

### Description
Individual todo item component for the list view.

### File Location
`client/src/Todo.js`

### Props
- `todo` (Object): Todo object to display
- `onToggle` (Function): Callback for toggling completion
- `onDelete` (Function): Callback for deleting the todo

### State
None (stateless functional component)

### Methods

#### handleToggle()
Handles click on todo item to toggle completion.

**Returns:** void

#### handleDelete()
Handles click on delete button.

**Returns:** void

### Render Structure
```jsx
<li className={`todo ${todo.completed ? 'completed' : ''}`}>
  <div className="todo-content" onClick={handleToggle}>
    <span className="todo-text">{todo.text}</span>
    <div className="todo-meta">
      <span className={`priority ${todo.priority}`}>
        {todo.priority}
      </span>
      <span className="date">
        {new Date(todo.createdAt).toLocaleDateString()}
      </span>
    </div>
  </div>
  <button className="delete-btn" onClick={handleDelete}>
    Delete
  </button>
</li>
```

## Styling Guidelines

### CSS Architecture
- Component-specific styles in separate CSS files
- Shared styles in `Todo.css`
- Global styles in `EnhancedApp.css`
- BEM methodology for class naming

### Color Scheme
- Primary: Blue tones for interactive elements
- Success: Green for completed todos
- Warning: Orange for high priority
- Danger: Red for delete actions

### Responsive Design
- Mobile-first approach
- Breakpoints at 768px and 1024px
- Flexible grid layouts for Kanban board

## Best Practices

### Component Design
1. **Single Responsibility**: Each component should have one primary purpose
2. **Props Interface**: Use clear, documented prop interfaces
3. **State Management**: Keep state as local as possible
4. **Performance**: Use React.memo for expensive components
5. **Accessibility**: Include proper ARIA labels and keyboard navigation

### Code Organization
1. **File Structure**: Group related components in folders
2. **Naming Conventions**: Use PascalCase for components, camelCase for functions
3. **Import Order**: React imports first, then third-party, then local
4. **Documentation**: Include JSDoc comments for complex functions

### Testing
1. **Unit Tests**: Test individual component logic
2. **Integration Tests**: Test component interactions
3. **E2E Tests**: Test complete user workflows

## Performance Considerations

### Optimization Techniques
1. **Memoization**: Use React.memo for components that render often
2. **Lazy Loading**: Implement code splitting for large components
3. **Virtual Scrolling**: Consider for long lists of todos
4. **Debouncing**: Debounce rapid state updates

### Bundle Analysis
- Monitor bundle size with webpack-bundle-analyzer
- Optimize imports to reduce bundle size
- Use dynamic imports for heavy dependencies

## Accessibility Features

### Keyboard Navigation
- Tab order for all interactive elements
- Enter/Space key support for buttons
- Escape key to close modals

### Screen Reader Support
- Proper heading hierarchy
- Alt text for images
- ARIA labels for complex interactions

### Visual Accessibility
- High contrast color schemes
- Focus indicators
- Scalable text and UI elements
