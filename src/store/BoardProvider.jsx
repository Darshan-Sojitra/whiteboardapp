import React, { useReducer } from "react";
import BoardContext from "./board-context";

import { TOOL_ACTION_TYPES, TOOL_ITEMS, BOARD_ACTIONS, } from "../constants";
import { createRoughElement, getSvgPathFromStroke } from "../utils/elemet";
import getStroke from "perfect-freehand";
// BoardProvider holds the actual state and update logic and provides them
import { isPointNearElement } from "../utils/elemet";


const boardReducer = (state, action) => {

    switch (action.type) {
        case BOARD_ACTIONS.CHANGE_TOOL: {
            return {
                ...state,
                activeTool: action.payload.tool,
            }
        }
        case BOARD_ACTIONS.CHANGE_ACTION_TYPE: {
            return {
                ...state,
                toolActionType: action.payload.actionType,
            }
        }
        case BOARD_ACTIONS.DRAW_DOWN: {
            const { clientX, clientY, stroke, fill, size } = action.payload;
            const newElement = createRoughElement(
                state.elements.length,
                clientX,
                clientY,
                clientX,
                clientY,
                {
                    type: state.activeTool,
                    stroke,
                    fill,
                    size,
                }
            );

            const prevElements = state.elements;

            return {
                ...state,
                toolActionType: state.activeTool === TOOL_ITEMS.TEXT
                    ? TOOL_ACTION_TYPES.WRITING :
                    TOOL_ACTION_TYPES.DRAWING,
                elements: [...prevElements, newElement],
            }
        }
        case BOARD_ACTIONS.DRAW_MOVE: {

            const { clientX, clientY } = action.payload;
            const newElements = [...state.elements];
            const index = state.elements.length - 1;
            const { type } = newElements[index];

            switch (type) {
                case TOOL_ITEMS.LINE:
                case TOOL_ITEMS.RECTANGLE:
                case TOOL_ITEMS.CIRCLE:
                case TOOL_ITEMS.ARROW: {
                    const { x1, y1, stroke, fill, size } = newElements[index];
                    const newElement = createRoughElement(
                        index,
                        x1,
                        y1,
                        clientX,
                        clientY,
                        {
                            type: state.activeTool,
                            stroke: stroke,
                            fill: fill,
                            size: size,

                        }
                    )
                    // Update the stored geometry so other logic (like erase hit-tests)
                    // sees the current end coordinates, not only the rough drawing.
                    newElements[index].roughEle = newElement.roughEle;
                    newElements[index].x2 = clientX;
                    newElements[index].y2 = clientY;
                    return {
                        ...state,
                        elements: newElements,
                    }


                }
                case TOOL_ITEMS.BRUSH: {
                    newElements[index].points = [
                        ...newElements[index].points,
                        { x: clientX, y: clientY }];
                    newElements[index].path = new Path2D(
                        getSvgPathFromStroke(getStroke(newElements[index].points))
                    );
                    return {
                        ...state,
                        elements: newElements,
                    };
                }

            };
            break;
        }
        case BOARD_ACTIONS.DRAW_UP: {
            const elementsCopy = [...state.elements];
            const newHistory = state.history.slice(0, state.index + 1);
            newHistory.push(elementsCopy);
            return {
                ...state,
                history: newHistory,
                index: state.index + 1,
            }
        }
        case BOARD_ACTIONS.ERASE: {
            const { clientX, clientY } = action.payload;
            // copy current elements into history before erasing
            const newHistory = state.history.slice(0, state.index + 1);
            newHistory.push([...state.elements]);

            // filter out any element near the erase point
            const newElements = state.elements.filter((element) => {
                return !isPointNearElement(element, clientX, clientY);
            });

            return {
                ...state,
                elements: newElements,
                history: newHistory,
                index: state.index + 1,
            }
        }
        case BOARD_ACTIONS.CHANGE_TEXT: {
            const index = state.elements.length - 1;
            const newElements = [...state.elements];

            newElements[index].text = action.payload.text; const newHistory = state.history.slice(0, state.index + 1);
            newHistory.push(newElements);


            return {
                ...state,
                toolActionType: TOOL_ACTION_TYPES.NONE,
                elements: newElements,
                history: newHistory,
                index: state.index + 1,

            }
        }
        case BOARD_ACTIONS.UNDO: {
            if (state.index <= 0) return state;
            return {
                ...state,
                elements: state.history[state.index - 1],
                index: state.index - 1,
            }
        }
        case BOARD_ACTIONS.REDO: {
            if (state.index >= state.history.length - 1) return state;
            return {
                ...state,
                elements: state.history[state.index + 1],
                index: state.index + 1,
            }
        }


    }
    // unknown action -> return current state to avoid returning undefined
    return state;
}
const initialBoardState = {
    activeTool: TOOL_ITEMS.LINE,
    elements: [],
    toolActionType: TOOL_ACTION_TYPES.NONE,
    history: [[]],
    index: 0,
}

const BoardProvider = ({ children }) => {
    const [boardState, dispatchBoardAction] = useReducer(
        boardReducer,
        initialBoardState
    )


    const changeToolHandler = (tool) => {
        dispatchBoardAction({
            type: BOARD_ACTIONS.CHANGE_TOOL,
            payload: {
                tool,
            }
        })
    }

    const boardMouseDownHandler = (event, toolboxState) => {
        if (boardState.toolActionType === TOOL_ACTION_TYPES.WRITING) return;

        if (boardState.activeTool === TOOL_ITEMS.TEXT) {
            dispatchBoardAction({
                type: BOARD_ACTIONS.CHANGE_ACTION_TYPE,
                payload: {
                    actionType: TOOL_ACTION_TYPES.DRAWING,

                }
            })
        }
        const { clientX, clientY } = event;
        // if currently selected tool is the eraser, start erasing
        if (boardState.activeTool === TOOL_ITEMS.ERASER) {
            dispatchBoardAction({
                type: BOARD_ACTIONS.CHANGE_ACTION_TYPE,
                payload: {
                    actionType: TOOL_ACTION_TYPES.ERASING,
                }
            })
            return;
        }
        dispatchBoardAction({
            type: BOARD_ACTIONS.DRAW_DOWN,
            payload: {
                clientX,
                clientY,
                stroke: toolboxState[boardState.activeTool]?.stroke,
                fill: toolboxState[boardState.activeTool]?.fill,
                size: toolboxState[boardState.activeTool]?.size,

            }
        })
    }

    const boardMouseMoveHandler = (event) => {
        if (boardState.toolActionType === TOOL_ACTION_TYPES.WRITING) {
            return;
        }
        const { clientX, clientY } = event;
        if (boardState.toolActionType === TOOL_ACTION_TYPES.DRAWING) {
            dispatchBoardAction({
                type: BOARD_ACTIONS.DRAW_MOVE,
                payload: {
                    clientX,
                    clientY,
                }
            })
        } else if (boardState.toolActionType === TOOL_ACTION_TYPES.ERASING) {
            dispatchBoardAction({
                type: BOARD_ACTIONS.ERASE,
                payload: {
                    clientX,
                    clientY,
                }
            })
        }

    }

    const boardMouseUpHandler = () => {
        if (boardState.toolActionType === TOOL_ACTION_TYPES.WRITING) return;
        if (boardState.toolActionType === TOOL_ACTION_TYPES.DRAWING) {
            dispatchBoardAction({
                type: BOARD_ACTIONS.DRAW_UP,

            })
        }
        dispatchBoardAction({
            type: BOARD_ACTIONS.CHANGE_ACTION_TYPE,
            payload: {
                actionType: TOOL_ACTION_TYPES.NONE,
            }

        })
    }

    const textAreaBlurHandler = (text) => {
        dispatchBoardAction({
            type: BOARD_ACTIONS.CHANGE_TEXT,
            payload: {
                text: text,

            }
        })

    }

    const boardUndoHandler = () => {
        dispatchBoardAction({
            type: BOARD_ACTIONS.UNDO,
        });
    };

    const boardRedoHandler = () => {
        dispatchBoardAction({
            type: BOARD_ACTIONS.REDO,
        })
    }

    const boartcontextvalue = {
        activeTool: boardState.activeTool,
        elements: boardState.elements,
        toolActionType: boardState.toolActionType,
        changeToolHandler,
        boardMouseDownHandler,
        boardMouseMoveHandler,
        boardMouseUpHandler,
        textAreaBlurHandler,
        undo: boardUndoHandler,
        redo: boardRedoHandler,
    }

    return (
        <BoardContext.Provider value={boartcontextvalue}>
            {children}
        </BoardContext.Provider >
    );
};

export default BoardProvider;