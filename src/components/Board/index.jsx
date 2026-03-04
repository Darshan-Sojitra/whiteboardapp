import React, { useRef, useEffect, useContext, useLayoutEffect } from 'react';
import rough from "roughjs"
import BoardContext from "../../store/board-context";
import toolboxContext from '../../store/toolbox-context';
import { TOOL_ACTION_TYPES, TOOL_ITEMS } from '../../constants';
import classes from "./index.module.css";

function Board() {
    const canvasRef = useRef();
    const textAreaRef = useRef();
    const { elements, boardMouseDownHandler,
        boardMouseMoveHandler,
        boardMouseUpHandler,
        textAreaBlurHandler,

        toolActionType
        // toolActionType,
    } = useContext(BoardContext);


    const { toolboxState } = useContext(toolboxContext);
    useEffect(() => {
        const canvas = canvasRef.current;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;


    }, []);

    useLayoutEffect(() => {
        const canvas = canvasRef.current;
        const roughCanvas = rough.canvas(canvas);
        const context = canvas.getContext("2d");


        elements.forEach(element => {
            switch (element.type) {
                case TOOL_ITEMS.LINE:
                case TOOL_ITEMS.RECTANGLE:
                case TOOL_ITEMS.CIRCLE:
                case TOOL_ITEMS.ARROW: {
                    roughCanvas.draw(element.roughEle);
                    break;
                }
                case TOOL_ITEMS.BRUSH: {
                    context.fillStyle = element.stroke;
                    context.fill(element.path);
                    context.restore();
                    break;
                }
                case TOOL_ITEMS.TEXT: {
                    context.textBaseline = "top";
                    context.font = element.size + "px Caveat";
                    context.fillStyle = element.stroke;
                    context.fillText(element.text, element.x1, element.y1);
                    context.restore();
                    break;

                }

                default: {

                    break;
                }
            }
        });
        return () => {

            context.clearRect(0, 0, canvas.width, canvas.height);// cleanup fucntion,
        }

    }, [elements]);


    useEffect(() => {
        const textarea = textAreaRef.current;
        if (toolActionType === TOOL_ACTION_TYPES.WRITING) {
            setTimeout(() => {
                textarea.focus();
            }, 0);
        }
    }, [toolActionType])

    const handleBoardMouseDown = (event) => {
        boardMouseDownHandler(event, toolboxState);
    }

    const handleMouseMove = (event) => {

        boardMouseMoveHandler(event);


    }
    const handleMouseUp = () => {
        boardMouseUpHandler();

    }

    return (
        <div className="Board">
            {toolActionType === TOOL_ACTION_TYPES.WRITING && <textarea
                type="text"
                ref={textAreaRef}
                className={classes.textElementBox}
                style={{
                    top: elements[elements.length - 1].y1,
                    left: elements[elements.length - 1].x1,
                    fontSize: elements[elements.length - 1]?.size + "px",
                    color: elements[elements.length - 1]?.stroke,

                }}
                onBlur={() => textAreaBlurHandler(event.target.value, toolboxState)}

            />}

            <canvas id="canvas" ref={canvasRef}
                onMouseDown={handleBoardMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
            ></canvas>
        </div>
    );
}

export default Board;
