import React, { useContext } from "react";

import cx from "classnames";

import classes from "./index.module.css";
import {
    COLORS,
    FILL_TOOL_TYPES,
    SIZE_TOOL_TYPES,
    STROKE_TOOL_TYPES,
    TOOL_ITEMS,
} from "../../constants";
import boardContext from "../../store/board-context";
import toolboxContext from "../../store/toolbox-context";

const Toolbox = () => {
    const { activeTool } = useContext(boardContext);
    const { toolboxState, changeStroke, changeFill, changeSize } =
        useContext(toolboxContext);

    const strokeColor = toolboxState[activeTool]?.stroke;
    const fillColor = toolboxState[activeTool]?.fill;
    const size = toolboxState[activeTool]?.size;

    return (
        <div className={classes.container}>
            {STROKE_TOOL_TYPES.includes(activeTool) && (
                <div className={classes.selectOptionContainer}>
                    <div className={classes.toolBoxLabel}>Stroke Color</div>
                    <div className={classes.colorsContainer}>
                        <div>
                            <input
                                className={classes.colorPicker}
                                type="color"
                                value={strokeColor}
                                onChange={(e) => changeStroke(activeTool, e.target.value)}
                            ></input>
                        </div>
                        {Object.keys(COLORS).map((k) => {
                            return (
                                <div
                                    key={k}
                                    className={cx(classes.colorBox, {
                                        [classes.activeColorBox]: strokeColor === COLORS[k],
                                    })}
                                    style={{ backgroundColor: COLORS[k] }}
                                    onClick={() => changeStroke(activeTool, COLORS[k])}
                                ></div>
                            );
                        })}
                    </div>
                </div>
            )}
            {FILL_TOOL_TYPES.includes(activeTool) && (
                <div className={classes.selectOptionContainer}>
                    <div className={classes.toolBoxLabel}>Fill Color</div>
                    <div className={classes.colorsContainer}>
                        {fillColor === null ? (
                            <div
                                className={cx(classes.colorPicker, classes.noFillColorBox)}
                                onClick={() => changeFill(activeTool, COLORS.BLACK)}
                            ></div>
                        ) : (
                            <div>
                                <input
                                    className={classes.colorPicker}
                                    type="color"
                                    value={fillColor}
                                    onChange={(e) => changeFill(activeTool, e.target.value)}
                                ></input>
                            </div>
                        )}
                        <div
                            className={cx(classes.colorBox, classes.noFillColorBox, {
                                [classes.activeColorBox]: fillColor === null,
                            })}
                            onClick={() => changeFill(activeTool, null)}
                        ></div>
                        {Object.keys(COLORS).map((k) => {
                            return (
                                <div
                                    key={k}
                                    className={cx(classes.colorBox, {
                                        [classes.activeColorBox]: fillColor === COLORS[k],
                                    })}
                                    style={{ backgroundColor: COLORS[k] }}
                                    onClick={() => changeFill(activeTool, COLORS[k])}
                                ></div>
                            );
                        })}
                    </div>
                </div>
            )}
            {SIZE_TOOL_TYPES.includes(activeTool) && (
                <div className={classes.selectOptionContainer}>
                    <div className={classes.toolBoxLabel}>
                        {activeTool === TOOL_ITEMS.TEXT ? "Font Size" : "Brush Size"}
                    </div>
                    <input
                        type="range"
                        min={activeTool === TOOL_ITEMS.TEXT ? 12 : 1}
                        max={activeTool === TOOL_ITEMS.TEXT ? 64 : 10}
                        step={1}
                        value={size}
                        onChange={(event) => changeSize(activeTool, event.target.value)}
                    ></input>
                </div>
            )}
        </div>
    );
};

export default Toolbox;
