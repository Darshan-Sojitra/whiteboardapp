
import React, { useContext } from "react";
import classes from "./index.module.css";
import cx from "classnames";
import { LuRectangleHorizontal } from "react-icons/lu"
import { FaArrowRight, FaRegCircle, FaSlash, FaPaintBrush, FaEraser, FaFont, FaRedoAlt, FaUndoAlt } from "react-icons/fa"
import BoardContext from "../../store/board-context";
import { TOOL_ITEMS } from "../../constants";

function Toolbar() {
    const { activeTool, changeToolHandler, undo, redo } = useContext(BoardContext);
    // through BoardContext.Provider. Components use useContext(BoardContext)
    // to read the current value supplied by the nearest Provider.

    return (
        <div className={classes.container}>

            <div className={cx(classes.toolItem, { [classes.active]: activeTool === TOOL_ITEMS.BRUSH })}
                onClick={() => changeToolHandler(TOOL_ITEMS.BRUSH)}
            > <FaPaintBrush />
            </div>


            <div className={cx(classes.toolItem, { [classes.active]: activeTool === TOOL_ITEMS.LINE })}
                onClick={() => changeToolHandler(TOOL_ITEMS.LINE)}
            > <FaSlash />
            </div>



            <div className={cx(classes.toolItem, { [classes.active]: activeTool === TOOL_ITEMS.RECTANGLE })}
                onClick={() => changeToolHandler(TOOL_ITEMS.RECTANGLE)}
            > <LuRectangleHorizontal />
            </div>

            <div className={cx(classes.toolItem, { [classes.active]: activeTool === TOOL_ITEMS.CIRCLE })}
                onClick={() => changeToolHandler(TOOL_ITEMS.CIRCLE)}
            > <FaRegCircle />
            </div>


            <div className={cx(classes.toolItem, { [classes.active]: activeTool === TOOL_ITEMS.ARROW })}
                onClick={() => changeToolHandler(TOOL_ITEMS.ARROW)}
            > <FaArrowRight />
            </div>

            <div className={cx(classes.toolItem, { [classes.active]: activeTool === TOOL_ITEMS.TEXT })}
                onClick={() => changeToolHandler(TOOL_ITEMS.TEXT)}
            > <FaFont />
            </div>

            <div className={cx(classes.toolItem, { [classes.active]: activeTool === TOOL_ITEMS.ERASER })}
                onClick={() => changeToolHandler(TOOL_ITEMS.ERASER)}
            > <FaEraser />
            </div>

            <div className={classes.toolItem}
                onClick={undo}
            > <FaUndoAlt />
            </div>
            <div className={classes.toolItem}
                onClick={redo}
            > <FaRedoAlt />
            </div>

        </div>
    );
}

export default Toolbar;