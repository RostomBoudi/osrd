import { useCallback } from 'react';

import {
  PointPickingElement,
  type QuadrilateralPickingElement,
  SegmentPickingElement,
} from './PathLayer';
import { useDraw, usePicking } from '../hooks/useCanvas';
import {
  type DataPoint,
  type DrawingFunction,
  type PickingDrawingFunction,
  type Point,
} from '../lib/types';
import { drawAliasedDisc, drawAliasedLine, drawAliasedQuadrilateral } from '../utils/canvas';
import { hexToRgb, indexToColor } from '../utils/colors';

export type QuadrilateralProps = {
  id: string;
  vertices: [DataPoint, DataPoint, DataPoint, DataPoint];
  style: {
    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
  };
};

/**
 * Draws a quadrilateral in the space time chart
 * Position correspond to each point of the quadrilateral
 *
 *      vertices[0]   ________ vertices[1]
 *                  /        /
 *     vertices[3] /________/ vertices[2]
 *
 */
export const Quadrilateral = ({ id, vertices, style }: QuadrilateralProps) => {
  const drawRegion = useCallback<DrawingFunction>(
    (ctx, { getSpacePixel, getTimePixel }) => {
      ctx.save();

      ctx.fillStyle = style.backgroundColor ?? 'lightblue';
      ctx.strokeStyle = style.borderColor ?? 'lightblue';
      ctx.lineWidth = style.borderWidth ?? 1;

      ctx.beginPath();
      vertices.forEach((dataPoint) => {
        ctx.lineTo(getTimePixel(dataPoint.time), getSpacePixel(dataPoint.position));
      });
      ctx.closePath();

      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },
    [vertices, style]
  );

  useDraw('background', drawRegion);

  const drawPicking = useCallback<PickingDrawingFunction>(
    (imageData, stcContext, scalingRatio) => {
      const { registerPickingElement, getSpacePixel, getTimePixel } = stcContext;

      const pickingElement: QuadrilateralPickingElement = {
        type: 'quadrilateral',
        pathId: id,
        vertices: vertices,
      };
      const index = registerPickingElement(pickingElement);
      const pointColor = hexToRgb(indexToColor(index));

      const points = pickingElement.vertices.map((point) => ({
        x: getTimePixel(point.time),
        y: getSpacePixel(point.position),
      })) as [Point, Point, Point, Point];
      drawAliasedQuadrilateral(imageData, points, pointColor, scalingRatio);
    },
    [id, vertices]
  );
  usePicking('paths', drawPicking);

  return null;
};
