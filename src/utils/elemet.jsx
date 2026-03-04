import rough from 'roughjs';
import { ARROW_LENGTH, TOOL_ITEMS } from '../constants';
import { getArrowHeadsCoordinates } from './math';
const generator = rough.generator();
import getStroke from 'perfect-freehand';
import { isPointCloseToLine } from './math';


export const createRoughElement = (id, x1, y1, x2, y2, { type, stroke, fill, size }) => {

    const element = {
        id,
        x1,
        y1,
        x2,
        y2,
        type,
        stroke,
        fill,
        size,
    };
    console.log("Creating element with options: ", { stroke, fill });
    let options = {
        seed: id + 1,// id acnt be 0, as seed value of 0 will generate same rough element for all elements. So adding 1 to id to avoid that.
        fillStyle: 'solid',
    }
    if (stroke) {
        options.stroke = stroke;
    }
    if (fill) {
        options.fill = fill;
    }
    if (size) {
        options.strokeWidth = size;
    }

    switch (type) {
        case TOOL_ITEMS.LINE:
            element.roughEle = generator.line(x1, y1, x2, y2, options);
            return element;
        case TOOL_ITEMS.RECTANGLE:
            element.roughEle = generator.rectangle(x1, y1, x2 - x1, y2 - y1, options);
            return element;
        case TOOL_ITEMS.CIRCLE: {
            const cx = (x1 + x2) / 2;
            const cy = (y1 + y2) / 2;
            const width = x2 - x1;
            const height = y2 - y1;
            element.roughEle = generator.ellipse(cx, cy, width, height, options);
            return element;
        }
        case TOOL_ITEMS.ARROW: {
            const { x3, y3, x4, y4 } = getArrowHeadsCoordinates(x1, y1, x2, y2, ARROW_LENGTH);
            const points = [
                [x1, y1],
                [x2, y2],
                [x3, y3],
                [x2, y2],
                [x4, y4],
            ]
            element.roughEle = generator.linearPath(points, options);
            return element;
        }
        case TOOL_ITEMS.BRUSH: {
            const brushelement = {
                id,
                points: [{ x: x1, y: y1 }],
                path: new Path2D(getSvgPathFromStroke(getStroke([{ x: x1, y: y1 }]))),
                type,
                stroke,
            }
            return brushelement;
        }
        case TOOL_ITEMS.TEXT: {
            element.text = "";
            return element;
        }

        default:
            throw new Error("Type not supported");


    }
}


export const isNearPoint = (x, y, x1, y1) => {
    return Math.abs(x - x1) < 5 && Math.abs(y - y1) < 5;
};

export const isPointNearElement = (element, pointX, pointY) => {
    const { x1, y1, x2, y2, type } = element;
    const context = document.getElementById("canvas").getContext("2d");
    switch (type) {
        case TOOL_ITEMS.LINE:
        case TOOL_ITEMS.ARROW:
            return isPointCloseToLine(x1, y1, x2, y2, pointX, pointY);
        case TOOL_ITEMS.RECTANGLE:
        case TOOL_ITEMS.CIRCLE:
            return (
                isPointCloseToLine(x1, y1, x2, y1, pointX, pointY) ||
                isPointCloseToLine(x2, y1, x2, y2, pointX, pointY) ||
                isPointCloseToLine(x2, y2, x1, y2, pointX, pointY) ||
                isPointCloseToLine(x1, y2, x1, y1, pointX, pointY)
            );
        case TOOL_ITEMS.BRUSH:
            return context.isPointInPath(element.path, pointX, pointY);
        case TOOL_ITEMS.TEXT:
            {
                context.font = `${element.size}px Caveat`;
                context.fillStyle = element.stroke;
                const textWidth = context.measureText(element.text).width;
                const textHeight = parseInt(element.size);
                context.restore();
                return (
                    isPointCloseToLine(x1, y1, x1 + textWidth, y1, pointX, pointY) ||
                    isPointCloseToLine(
                        x1 + textWidth,
                        y1,
                        x1 + textWidth,
                        y1 + textHeight,
                        pointX,
                        pointY
                    ) ||
                    isPointCloseToLine(
                        x1 + textWidth,
                        y1 + textHeight,
                        x1,
                        y1 + textHeight,
                        pointX,
                        pointY
                    ) ||
                    isPointCloseToLine(x1, y1 + textHeight, x1, y1, pointX, pointY)
                );
            }
        default:
            throw new Error("Type not recognized");
    }
};





export const getSvgPathFromStroke = (stroke) => {
    if (!stroke.length) return "";

    const d = stroke.reduce(
        (acc, [x0, y0], i, arr) => {
            const [x1, y1] = arr[(i + 1) % arr.length];
            acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
            return acc;
        },
        ["M", ...stroke[0], "Q"]
    );

    d.push("Z");
    return d.join(" ");
};
