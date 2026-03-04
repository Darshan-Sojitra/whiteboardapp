import React, { useReducer } from "react";
import { COLORS, TOOL_ITEMS, TOOLBOX_ACTIONS } from "../constants";
import toolboxContext from "./toolbox-context";


function toolboxReducer(state, action) {
    switch (action.type) {

        case TOOLBOX_ACTIONS.CHANGE_STROKE: {
            const newState = { ...state };
            newState[action.payload.toolItem].stroke = action.payload.stroke;

            return newState;
        }
        case TOOLBOX_ACTIONS.CHANGE_FILL: {
            const newState = { ...state };
            newState[action.payload.toolItem].fill = action.payload.fill;
            return newState;
        }
        case TOOLBOX_ACTIONS.CHANGE_SIZE: {
            const newState = { ...state };
            newState[action.payload.toolItem].size = action.payload.size;
            return newState;
        }

        default:
            return state;

    }

}

const initialToolboxState = {
    [TOOL_ITEMS.LINE]: {
        stroke: COLORS.BLACK,
        size: 1,
    },
    [TOOL_ITEMS.RECTANGLE]: {
        stroke: COLORS.BLACK,
        size: 1,
        fill: null,
    },
    [TOOL_ITEMS.CIRCLE]: {
        stroke: COLORS.BLACK,
        size: 1,
        fill: null,
    },
    [TOOL_ITEMS.ARROW]: {
        stroke: COLORS.BLACK,
        size: 1,
    },
    [TOOL_ITEMS.BRUSH]: {
        stroke: COLORS.BLACK,
        size: 1,
    },
    [TOOL_ITEMS.TEXT]: {
        stroke: COLORS.BLACK,
        size: 16,
    },
    [TOOL_ITEMS.ERASER]: {
        size: 1,
    },
    [TOOL_ITEMS.TEXT]: {
        stroke: COLORS.BLACK,
        size: 16,
    }

}

const ToolboxProvider = ({ children }) => {
    const [toolboState, dispatchToolboxAction] = useReducer(
        toolboxReducer,
        initialToolboxState
    );

    const changeStrokeHandler = (toolItem, stroke) => {
        dispatchToolboxAction({
            type: TOOLBOX_ACTIONS.CHANGE_STROKE,
            payload: {
                toolItem,
                stroke,
            }
        });
    };

    const changeFillHandler = (toolItem, fill) => {
        dispatchToolboxAction({
            type: TOOLBOX_ACTIONS.CHANGE_FILL,
            payload: {
                toolItem,
                fill,
            }
        });
    };

    const changeSizeHandler = (toolItem, size) => {
        dispatchToolboxAction({
            type: TOOLBOX_ACTIONS.CHANGE_SIZE,
            payload: {
                toolItem,
                size: parseInt(size),
            }
        });
    };

    const toolboxContextValue = {
        toolboxState: toolboState,
        changeStroke: changeStrokeHandler,
        changeFill: changeFillHandler,
        changeSize: changeSizeHandler,

    }



    return (
        <toolboxContext.Provider value={toolboxContextValue}>
            {children}
        </toolboxContext.Provider>
    );
}

export default ToolboxProvider;