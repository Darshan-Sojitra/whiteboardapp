import { createContext } from "react";

const BoardContext = createContext({
    activeTool: "",
    toolActionType: "",
    elements: [],
    history: [[]],
    inde: 0,


    boardMouseDownHandler: () => { },
    changeToolHandler: () => { },
    boardMouseMoveHandler: () => { },
    boardMouseUpHandler: () => { },
    textAreaBlurHandler: () => { },

});
// BoardContext is created using createContext to share board related data.

export default BoardContext;