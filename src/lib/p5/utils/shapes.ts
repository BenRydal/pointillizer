import type p5 from "p5";
import type { ShapeType } from "../../stores/drawingConfig";

/**
 * Draw a shape at the specified position with the given color
 */
export function drawShape(
    p: p5,
    shape: ShapeType,
    xPos: number,
    yPos: number,
    size: number,
    color: number[]
): void {
    p.fill(color);
    p.noStroke();

    switch (shape) {
        case "circle":
            p.circle(xPos, yPos, size);
            break;
        case "circleOutlined":
            p.stroke(0);
            p.circle(xPos, yPos, size);
            break;
        case "square":
            p.rect(xPos, yPos, size, size);
            break;
        case "squareOutlined":
            p.stroke(0);
            p.rect(xPos, yPos, size, size);
            break;
        case "plus": {
            const thickness = size / 4;
            p.rect(xPos, yPos, thickness, size);
            p.rect(xPos, yPos, size, thickness);
            break;
        }
        case "slash": {
            p.push();
            p.translate(xPos, yPos);
            p.rotate(-Math.PI / 4);
            p.rect(0, 0, size, size / 4);
            p.pop();
            break;
        }
        default:
            p.circle(xPos, yPos, size);
            break;
    }
}
