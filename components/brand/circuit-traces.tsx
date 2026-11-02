import { CGII_SHARDS, CGII_VIEWBOX } from "@/components/brand/cgii-mark";
import { cn } from "@/lib/utils";

type Point = [number, number];
/** Tramo de pista: ángulo de pantalla en grados (0 derecha, 90 abajo) y largo. */
type Move = [angle: number, length: number];

interface Bus {
  /** Punto de partida junto a la marca: ahí va el rombo de pista. */
  from: Point;
  moves: Move[];
  /** Pistas en paralelo y separación entre ellas. */
  lanes: number;
  gap?: number;
}

const VIEW_WIDTH = 720;
const VIEW_HEIGHT = 480;
const [, , MARK_W, MARK_H] = CGII_VIEWBOX.split(" ").map(Number);
// Marca de 300 de alto, centrada a la derecha del lienzo.
const MARK_SCALE = 300 / MARK_H;
const MARK_X = 470 - (MARK_W * MARK_SCALE) / 2;
const MARK_Y = 90;

/**
 * Buses de pistas que salen de la marca. Solo giran en los ángulos del logo
 * (verticales y ±30°, más sus opuestos); los que van a la izquierda zigzaguean
 * como los chevrones de la marca. Terminan fuera del lienzo y la máscara los apaga.
 */
const BUSES: Bus[] = [
  { from: [352, 168], moves: [[-150, 60], [-90, 70], [-150, 420]], lanes: 4 },
  { from: [338, 250], moves: [[150, 36], [-150, 52], [150, 52], [-150, 52], [150, 380]], lanes: 3 },
  { from: [360, 336], moves: [[150, 54], [90, 64], [150, 400]], lanes: 3 },
  { from: [590, 150], moves: [[-30, 46], [-90, 220]], lanes: 3 },
  { from: [606, 250], moves: [[-30, 36], [30, 52], [-30, 300]], lanes: 2 },
  { from: [590, 340], moves: [[30, 50], [90, 260]], lanes: 2 },
];

function walk(from: Point, moves: Move[]): Point[] {
  const points: Point[] = [from];
  for (const [angle, length] of moves) {
    const [x, y] = points[points.length - 1];
    const rad = (angle * Math.PI) / 180;
    points.push([x + Math.cos(rad) * length, y + Math.sin(rad) * length]);
  }
  return points;
}

/** Polilínea paralela a `offset` de distancia, con uniones en inglete como las pistas de un circuito. */
function parallel(points: Point[], offset: number): Point[] {
  const normals = points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i];
    const len = Math.hypot(x - px, y - py);
    return [-(y - py) / len, (x - px) / len] as Point;
  });
  return points.map(([x, y], i) => {
    const a = normals[Math.max(0, i - 1)];
    const b = normals[Math.min(normals.length - 1, i)];
    const mx = a[0] + b[0];
    const my = a[1] + b[1];
    const miter = offset / ((mx * b[0] + my * b[1]) / Math.hypot(mx, my) || 1);
    const ml = Math.hypot(mx, my) || 1;
    return [x + (mx / ml) * miter, y + (my / ml) * miter];
  });
}

const toPath = (points: Point[]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");

const LANES = BUSES.flatMap((bus, b) => {
  const gap = bus.gap ?? 11;
  const center = walk(bus.from, bus.moves);
  return Array.from({ length: bus.lanes }, (_, lane) => {
    const points = parallel(center, (lane - (bus.lanes - 1) / 2) * gap);
    return { key: `${b}-${lane}`, d: toPath(points), pad: points[0], pulse: lane === Math.floor(bus.lanes / 2), order: b };
  });
});

/**
 * Trazas de marca CGII: buses de pistas de circuito que salen de la marca dibujada
 * en línea fina y se pierden hacia los bordes. Reemplaza al radar de las cabeceras:
 * el mismo lugar de fondo, pero con la geometría propia del logo (isométrica, a 30°)
 * en vez de un efecto genérico — la versión del CSIRT del mosaico de marca que
 * hakaisecurity.io pone detrás de su personaje (medido con REA: un SVG de marca al
 * 5-6% más un degradado radial).
 *
 * Las pistas se dibujan una vez al cargar y un pulso recorre la del medio de cada
 * bus hacia afuera; con movimiento reducido quedan dibujadas y quietas. Decorativa.
 */
export function CircuitTraces({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute [mask-image:radial-gradient(ellipse_62%_70%_at_62%_50%,#000_35%,transparent_100%)]",
        className,
      )}
    >
      <svg viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`} className="size-full" preserveAspectRatio="xMidYMid slice">
        {LANES.map(({ key, d, order }) => (
          <path
            key={key}
            d={d}
            pathLength={1}
            strokeDasharray="1"
            style={{ animationDelay: `${0.2 + order * 0.1}s` }}
            className="fill-none stroke-primary-500/35 motion-safe:animate-trace-draw"
            strokeWidth={1.25}
            strokeLinejoin="miter"
          />
        ))}
        {LANES.filter(({ pulse }) => pulse).map(({ key, d, order }) => (
          <path
            key={key}
            d={d}
            pathLength={1}
            strokeDasharray="0.1 1.2"
            strokeDashoffset={0.1}
            style={{ animationDelay: `${2 + order * 0.8}s` }}
            className="hidden fill-none stroke-primary-300 motion-safe:inline motion-safe:animate-trace-pulse"
            strokeWidth={2}
            strokeLinecap="round"
          />
        ))}
        {LANES.map(({ key, pad: [x, y] }) => (
          <rect
            key={key}
            x={x - 2.5}
            y={y - 2.5}
            width={5}
            height={5}
            transform={`rotate(45 ${x} ${y})`}
            className="fill-background stroke-primary-400/70"
            strokeWidth={1.25}
          />
        ))}
        <g transform={`translate(${MARK_X} ${MARK_Y}) scale(${MARK_SCALE})`}>
          <g transform={`translate(0,${MARK_H}) scale(0.1,-0.1)`}>
            {CGII_SHARDS.map((shard, i) => (
              <path
                key={i}
                d={shard.d}
                vectorEffect="non-scaling-stroke"
                className={cn("fill-none", shard.tone === "green" ? "stroke-primary-400/80" : "stroke-white/30")}
                strokeWidth={1.25}
              />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
