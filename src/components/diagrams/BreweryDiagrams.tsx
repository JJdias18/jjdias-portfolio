import { useId, type ReactNode } from 'react';
import type { DiagramCopy } from '@/types/content';

/**
 * Database diagrams for the Brewery project, drawn from its real PostgreSQL script.
 * Pure SVG coloured with design tokens (fill-*, stroke-*), so they stay sharp at any size
 * and follow the active theme. Table and column names are kept exactly as in the schema.
 */

export interface DiagramProps {
  labels: DiagramCopy;
  title: string;
  description: string;
  className?: string;
}

const VIEWBOX = '0 0 960 600';

function DiagramSvg({
  title,
  description,
  className,
  children,
}: Omit<DiagramProps, 'labels'> & { children: ReactNode }) {
  const id = useId();
  return (
    <svg
      viewBox={VIEWBOX}
      role="img"
      aria-labelledby={`${id}-title ${id}-desc`}
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      <title id={`${id}-title`}>{title}</title>
      <desc id={`${id}-desc`}>{description}</desc>
      {children}
    </svg>
  );
}

/** Arrow head shared by the connectors of one diagram. */
function ArrowMarker({ id }: { id: string }) {
  return (
    <defs>
      <marker
        id={id}
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path d="M0 0 L10 5 L0 10 z" className="fill-neon" />
      </marker>
    </defs>
  );
}

/** Neon connector: a wide faint stroke for the glow and a thin bright one on top. */
function NeonPath({ d, marker }: { d: string; marker?: string }) {
  return (
    <g fill="none">
      <path
        d={d}
        className="stroke-neon"
        strokeWidth={7}
        strokeOpacity={0.18}
        strokeLinecap="round"
      />
      <path
        d={d}
        className="stroke-neon"
        strokeWidth={2}
        strokeLinecap="round"
        markerEnd={marker ? `url(#${marker})` : undefined}
      />
    </g>
  );
}

function Label({
  x,
  y,
  children,
  tone = 'muted',
  size = 13,
  anchor = 'start',
  upper = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  tone?: 'muted' | 'text' | 'accent';
  size?: number;
  anchor?: 'start' | 'middle' | 'end';
  upper?: boolean;
}) {
  const toneClass = { muted: 'fill-muted', text: 'fill-text', accent: 'fill-accent' }[tone];
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      textAnchor={anchor}
      letterSpacing={upper ? '0.12em' : undefined}
      className={`font-mono ${toneClass} ${upper ? 'uppercase' : ''}`}
    >
      {children}
    </text>
  );
}

// ── 1. Relational model and batch traceability ─────────────────────────────

interface TableBox {
  name: string;
  columns: readonly [string, string];
  partitioned?: boolean;
}

const BOX_W = 200;
const BOX_H = 112;
/** Grid of 4 columns × 3 lanes. */
const colX = (col: number) => 20 + col * 246;
const rowY = (row: number) => 72 + row * 196;

/** Snake layout: purchasing left→right, production right→left, sales left→right. */
const LANES: readonly { lane: keyof DiagramCopy; tables: readonly TableBox[] }[] = [
  {
    lane: 'purchasing',
    tables: [
      { name: 'tabla_proveedor', columns: ['id_proveedor', 'nombre'] },
      { name: 'tabla_compra', columns: ['id_compra', 'id_proveedor'] },
      { name: 'tabla_detalle_compra', columns: ['id_compra', 'id_materia_prima'] },
      {
        name: 'tabla_inventario_mp',
        columns: ['id_materia_prima', 'fecha_ingreso'],
        partitioned: true,
      },
    ],
  },
  {
    lane: 'production',
    tables: [
      { name: 'tabla_produccion', columns: ['codigo_lote', 'fecha_produccion'], partitioned: true },
      { name: 'tabla_cervezas', columns: ['id_cerveza', 'id_tipo_cerveza'] },
      { name: 'tabla_receta', columns: ['id_cerveza', 'id_materia_prima'] },
      { name: 'tabla_materia_prima', columns: ['id_materia_prima', 'costo_estandar'] },
    ],
  },
  {
    lane: 'sales',
    tables: [
      {
        name: 'tabla_inventario_pt',
        columns: ['id_produccion', 'cantidad_actual'],
        partitioned: true,
      },
      { name: 'tabla_detalle_venta', columns: ['id_produccion', 'cantidad'] },
      { name: 'tabla_venta', columns: ['id_venta', 'fecha_venta'], partitioned: true },
      { name: 'tabla_cliente', columns: ['id_cliente', 'nombre'] },
    ],
  },
];

function Table({
  x,
  y,
  table,
  partitionedLabel,
}: {
  x: number;
  y: number;
  table: TableBox;
  partitionedLabel: string;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={BOX_W}
        height={BOX_H}
        rx={8}
        className={`fill-surface ${table.partitioned ? 'stroke-accent' : 'stroke-line'}`}
        strokeWidth={table.partitioned ? 1.5 : 1}
      />
      <line x1={x} x2={x + BOX_W} y1={y + 34} y2={y + 34} className="stroke-line" />
      <Label x={x + 12} y={y + 22} tone="text" size={13}>
        {table.name}
      </Label>
      <Label x={x + 12} y={y + 56} size={12}>
        {table.columns[0]}
      </Label>
      <Label x={x + 12} y={y + 76} size={12}>
        {table.columns[1]}
      </Label>
      {table.partitioned && (
        <Label x={x + BOX_W - 12} y={y + BOX_H - 12} tone="accent" size={10} anchor="end" upper>
          {partitionedLabel}
        </Label>
      )}
    </g>
  );
}

export function BrewerySchemaDiagram({ labels, ...svg }: DiagramProps) {
  const marker = `${useId()}-arrow`;
  const midY = (row: number) => rowY(row) + BOX_H / 2;
  const right = (col: number) => colX(col) + BOX_W;
  const centerX = (col: number) => colX(col) + BOX_W / 2;

  // Connectors follow the batch from supplier to customer.
  const paths = [
    ...[0, 1, 2].map((c) => `M${right(c)} ${midY(0)} H${colX(c + 1) - 4}`),
    `M${centerX(3)} ${rowY(0) + BOX_H} V${rowY(1) - 4}`,
    ...[3, 2, 1].map((c) => `M${colX(c)} ${midY(1)} H${right(c - 1) + 4}`),
    `M${centerX(0)} ${rowY(1) + BOX_H} V${rowY(2) - 4}`,
    ...[0, 1, 2].map((c) => `M${right(c)} ${midY(2)} H${colX(c + 1) - 4}`),
  ];

  return (
    <DiagramSvg {...svg}>
      <ArrowMarker id={marker} />
      <Label x={20} y={30} tone="accent" size={13} upper>
        {labels.traceability}
      </Label>
      {LANES.map(({ lane }, row) => (
        <Label key={lane} x={20} y={rowY(row) - 12} size={11} upper>
          {labels[lane]}
        </Label>
      ))}
      {paths.map((d) => (
        <NeonPath key={d} d={d} marker={marker} />
      ))}
      {/* Production tables are listed left to right, but the batch flows right to left. */}
      {LANES.map(({ tables }, row) =>
        tables.map((table, col) => (
          <Table
            key={table.name}
            x={colX(col)}
            y={rowY(row)}
            table={table}
            partitionedLabel={labels.partitioned}
          />
        )),
      )}
    </DiagramSvg>
  );
}

// ── 2. Range partitioning and archiving ────────────────────────────────────

const SEMESTERS = ['2024_s1', '2024_s2', '2025_s1', '2025_s2'] as const;
const MONTHS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const PRUNED_MONTH = '07';

export function BreweryPartitionsDiagram({ labels, ...svg }: DiagramProps) {
  const marker = `${useId()}-arrow`;
  const semesterX = (i: number) => 20 + i * 190;
  const monthX = (i: number) => 20 + i * 62;
  const defaultX = monthX(12) + 6;
  const prunedX = monthX(MONTHS.indexOf(PRUNED_MONTH));

  return (
    <DiagramSvg {...svg}>
      <ArrowMarker id={marker} />

      {/* Parent table */}
      <rect
        x={250}
        y={24}
        width={460}
        height={80}
        rx={8}
        className="fill-surface stroke-accent"
        strokeWidth={1.5}
      />
      <Label x={480} y={56} tone="text" size={16} anchor="middle">
        tabla_inventario_mp
      </Label>
      <Label x={480} y={82} size={12} anchor="middle">
        PARTITION BY RANGE (fecha_ingreso)
      </Label>
      {/* Bus from the parent: a tick to each semester, and down the right edge to the months. */}
      <path
        d={[
          'M480 104 V146',
          `M${semesterX(0) + 88} 146 H946 V306 H${defaultX + 144}`,
          ...SEMESTERS.map((_, i) => `M${semesterX(i) + 88} 146 V176`),
        ].join(' ')}
        className="stroke-line"
        fill="none"
      />

      {/* Previous years: one partition per semester */}
      <Label x={20} y={134} size={11} upper>
        {labels.previousYears}
      </Label>
      {SEMESTERS.map((name, i) => {
        const archived = i === 0;
        return (
          <g key={name}>
            <rect
              x={semesterX(i)}
              y={176}
              width={176}
              height={56}
              rx={6}
              className={archived ? 'fill-bg stroke-muted' : 'fill-surface stroke-line'}
              strokeDasharray={archived ? '6 5' : undefined}
            />
            <Label
              x={semesterX(i) + 88}
              y={210}
              tone={archived ? 'muted' : 'text'}
              size={13}
              anchor="middle"
            >
              {name}
            </Label>
          </g>
        );
      })}

      {/* Current year: one partition per month, plus DEFAULT */}
      <Label x={20} y={266} size={11} upper>
        {labels.currentYear}
      </Label>
      {MONTHS.map((month, i) => {
        const pruned = month === PRUNED_MONTH;
        return (
          <g key={month}>
            {pruned && (
              <rect
                x={monthX(i) - 4}
                y={274}
                width={62}
                height={64}
                rx={8}
                className="fill-neon"
                fillOpacity={0.16}
              />
            )}
            <rect
              x={monthX(i)}
              y={278}
              width={54}
              height={56}
              rx={6}
              className={pruned ? 'fill-surface stroke-neon' : 'fill-surface stroke-line'}
              strokeWidth={pruned ? 2 : 1}
            />
            <Label
              x={monthX(i) + 27}
              y={312}
              tone={pruned ? 'accent' : 'text'}
              size={13}
              anchor="middle"
            >
              {month}
            </Label>
          </g>
        );
      })}
      <rect
        x={defaultX}
        y={278}
        width={150 - 6}
        height={56}
        rx={6}
        className="fill-surface stroke-line"
        strokeDasharray="2 4"
      />
      <Label x={defaultX + 72} y={312} size={12} anchor="middle" upper>
        {labels.fallback}
      </Label>

      {/* Partition pruning */}
      <NeonPath d={`M${prunedX + 27} 384 V346`} marker={marker} />
      <Label x={prunedX + 27} y={406} tone="accent" size={12} anchor="middle">
        {labels.pruning}
      </Label>

      {/* Archiving with DETACH PARTITION */}
      <path
        // Leaves 2024_s1 on the left and runs down the margin, clear of the month boxes.
        d={`M${semesterX(0)} 204 H8 V524 H14`}
        className="stroke-muted"
        strokeDasharray="6 5"
        fill="none"
        markerEnd={`url(#${marker})`}
      />
      <rect
        x={20}
        y={478}
        width={420}
        height={92}
        rx={8}
        className="fill-bg stroke-line"
        strokeDasharray="6 5"
      />
      <Label x={40} y={510} tone="text" size={14}>
        cerveceria_historico
      </Label>
      <Label x={40} y={540} size={12}>
        tabla_inventario_mp_2024_s1
      </Label>
      <Label x={470} y={520} size={12}>
        {labels.archived}
      </Label>
      <Label x={470} y={544} tone="accent" size={12}>
        ALTER TABLE … DETACH PARTITION
      </Label>
    </DiagramSvg>
  );
}

// ── 3. Inventory trigger under concurrency ─────────────────────────────────

const LANE_A = 150;
const LANE_ROW = 480;
const LANE_B = 810;

export function BreweryInventoryTriggerDiagram({ labels, ...svg }: DiagramProps) {
  const marker = `${useId()}-arrow`;
  const step = (y: number, from: number, to: number) =>
    `M${from} ${y} H${to + (to > from ? -6 : 6)}`;

  return (
    <DiagramSvg {...svg}>
      <ArrowMarker id={marker} />
      <Label x={480} y={30} size={12} anchor="middle">
        INSERT INTO tabla_detalle_venta → trg_descontar_pt (BEFORE INSERT)
      </Label>

      {/* Lane headers and lifelines */}
      {[
        { x: LANE_A, title: labels.sessionA },
        { x: LANE_ROW, title: 'tabla_inventario_pt · lote 8' },
        { x: LANE_B, title: labels.sessionB },
      ].map(({ x, title }) => (
        <g key={x}>
          <rect
            x={x - 130}
            y={52}
            width={260}
            height={44}
            rx={8}
            className="fill-surface stroke-line"
          />
          <Label x={x} y={80} tone="text" size={13} anchor="middle">
            {title}
          </Label>
          <path d={`M${x} 96 V568`} className="stroke-line" strokeDasharray="4 6" fill="none" />
        </g>
      ))}

      {/* Row lock held by session A */}
      <rect
        x={LANE_ROW - 7}
        y={136}
        width={14}
        height={208}
        rx={7}
        className="fill-neon"
        fillOpacity={0.85}
      />
      <rect
        x={LANE_ROW - 14}
        y={130}
        width={28}
        height={220}
        rx={14}
        className="fill-neon"
        fillOpacity={0.15}
      />

      {/* Session A */}
      <NeonPath d={step(150, LANE_A, LANE_ROW - 14)} marker={marker} />
      <Label x={LANE_A + 12} y={140} size={12}>
        SELECT … FOR UPDATE
      </Label>
      <Label x={LANE_A + 12} y={170} tone="text" size={12}>
        {labels.locksRow}
      </Label>

      <NeonPath d={step(250, LANE_A, LANE_ROW - 14)} marker={marker} />
      <Label x={LANE_A + 12} y={240} size={12}>
        UPDATE cantidad_actual
      </Label>
      <Label x={LANE_ROW + 24} y={256} tone="accent" size={14}>
        980 → 940
      </Label>

      <Label x={LANE_A + 12} y={336} tone="text" size={12}>
        COMMIT · {labels.commits}
      </Label>

      {/* Session B waits for the lock, then re-checks and fails */}
      <path
        d={step(200, LANE_B, LANE_ROW + 14)}
        className="stroke-muted"
        strokeWidth={1.5}
        fill="none"
        markerEnd={`url(#${marker})`}
      />
      <Label x={LANE_B - 12} y={190} size={12} anchor="end">
        SELECT … FOR UPDATE
      </Label>
      <path
        d={`M${LANE_B} 214 V350`}
        className="stroke-accent"
        strokeWidth={3}
        strokeDasharray="3 6"
        strokeLinecap="round"
        fill="none"
      />
      <Label x={LANE_B + 14} y={286} tone="accent" size={12}>
        {labels.waits}
      </Label>

      <path
        d={step(400, LANE_B, LANE_ROW + 14)}
        className="stroke-muted"
        strokeWidth={1.5}
        fill="none"
        markerEnd={`url(#${marker})`}
      />
      <Label x={LANE_B - 12} y={390} size={12} anchor="end">
        {labels.rechecks}
      </Label>
      <Label x={LANE_B - 12} y={424} size={12} anchor="end">
        940 ≥ 999999 ? → false
      </Label>

      <rect
        x={LANE_B - 190}
        y={470}
        width={320}
        height={64}
        rx={8}
        className="fill-surface stroke-accent"
        strokeWidth={1.5}
      />
      <Label x={LANE_B - 30} y={498} tone="accent" size={13} anchor="middle">
        RAISE EXCEPTION
      </Label>
      <Label x={LANE_B - 30} y={520} tone="text" size={12} anchor="middle">
        {labels.rejected}
      </Label>
    </DiagramSvg>
  );
}
