import type { ComponentType } from 'react';
import {
  BreweryInventoryTriggerDiagram,
  BreweryPartitionsDiagram,
  BrewerySchemaDiagram,
  type DiagramProps,
} from './BreweryDiagrams';
import type { DiagramId } from '@/types/content';

/** Maps the diagram ids used in content to their components. */
export const DIAGRAMS: Record<DiagramId, ComponentType<DiagramProps>> = {
  'brewery-schema': BrewerySchemaDiagram,
  'brewery-partitions': BreweryPartitionsDiagram,
  'brewery-inventory-trigger': BreweryInventoryTriggerDiagram,
};
