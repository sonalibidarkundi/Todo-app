import React, { useState, useEffect, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import Todo from '../Todo';

const columnsFromBackend = {
  'todo': {
    name: 'To Do',
    items: []
  },
  'inprogress': {
    name: 'In Progress',
    items: []
  },
  'done': {
    name: 'Done',
    items: []
  }
};

function KanbanBoard({ todos, onToggle, onDelete, onStatusChange }) {
  const [columns, setColumns] = useState(columnsFromBackend);

  useEffect(() => {
    // Distribute todos into columns based on status
    const newColumns = {
      todo: { ...columns.todo, items: [] },
      inprogress: { ...columns.inprogress, items: [] },
      done: { ...columns.done, items: [] }
    };
    todos.forEach(todo => {
      const status = todo.status || 'todo';
      if (!newColumns[status]) {
        newColumns[status] = { name: status, items: [] };
      }
      newColumns[status].items.push(todo);
    });
    setColumns(newColumns);
  }, [todos]);

  const onDragEnd = useCallback((result) => {
    if (!result.destination) return;
    const { source, destination } = result;

    if (source.droppableId !== destination.droppableId) {
      const sourceColumn = columns[source.droppableId];
      const destColumn = columns[destination.droppableId];
      const sourceItems = [...sourceColumn.items];
      const destItems = [...destColumn.items];
      const [removed] = sourceItems.splice(source.index, 1);
      removed.status = destination.droppableId; // update status
      destItems.splice(destination.index, 0, removed);
      setColumns({
        ...columns,
        [source.droppableId]: {
          ...sourceColumn,
          items: sourceItems
        },
        [destination.droppableId]: {
          ...destColumn,
          items: destItems
        }
      });
      onStatusChange(removed.id, removed.status);
    } else {
      const column = columns[source.droppableId];
      const copiedItems = [...column.items];
      const [removed] = copiedItems.splice(source.index, 1);
      copiedItems.splice(destination.index, 0, removed);
      setColumns({
        ...columns,
        [source.droppableId]: {
          ...column,
          items: copiedItems
        }
      });
    }
  }, [columns, onStatusChange]);

  return (
    <div style={{ display: 'flex', justifyContent: 'center', height: '100%', gap: '20px', flexWrap: 'wrap' }}>
      <DragDropContext onDragEnd={onDragEnd}>
        {Object.entries(columns).map(([id, column]) => {
          return (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                margin: '0 10px',
                flex: '1 1 300px',
                minWidth: '250px',
                maxWidth: '400px',
                boxSizing: 'border-box'
              }}
              key={id}
            >
              <h2>{column.name}</h2>
              <Droppable droppableId={id} key={id}>
                {(provided, snapshot) => (
                  <div
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    style={{
                      background: snapshot.isDraggingOver ? 'lightblue' : 'lightgrey',
                      padding: 8,
                      width: '100%',
                      minHeight: 300,
                      maxHeight: '70vh',
                      overflowY: 'auto',
                      borderRadius: 8,
                      boxSizing: 'border-box'
                    }}
                  >
                    {column.items.map((item, index) => (
                      <Draggable
                        key={item.id}
                        draggableId={item.id.toString()}
                        index={index}
                      >
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            style={{
                              userSelect: 'none',
                              margin: '0 0 8px 0',
                              ...provided.draggableProps.style
                            }}
                          >
                            <Todo
                              todo={item}
                              onToggle={onToggle}
                              onDelete={onDelete}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </DragDropContext>
    </div>
  );
}

export default KanbanBoard;
