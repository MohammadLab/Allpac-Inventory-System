
import { Product, Category, Machine } from './types';

export const PRODUCTS: Product[] = [
  { id: 'p1', sku: 'HC-10', category: Category.PAPER_CUP, size: '10oz', spec: 'Paper Hot Cup', caseQty: 1000, palletQty: 24, machineCompatibility: ['M10'] },
  { id: 'p2', sku: 'HC-12', category: Category.PAPER_CUP, size: '12oz', spec: 'Paper Hot Cup', caseQty: 1000, palletQty: 24, machineCompatibility: ['M12'] },
  { id: 'p3', sku: 'HC-16', category: Category.PAPER_CUP, size: '16oz', spec: 'Paper Hot Cup', caseQty: 1000, palletQty: 24, machineCompatibility: ['M16-A', 'M16-B'] },
  { id: 'p4', sku: 'CC-16', category: Category.PAPER_CUP, size: '16oz', spec: 'Paper Cold Cup', caseQty: 1000, palletQty: 24, machineCompatibility: ['M16-A', 'M16-B'] },
  { id: 'p5', sku: 'CC-22', category: Category.PAPER_CUP, size: '22oz', spec: 'Paper Cold Cup', caseQty: 1000, palletQty: 24, machineCompatibility: ['M22'] },
  { id: 'p6', sku: 'CC-32', category: Category.PAPER_CUP, size: '32oz', spec: 'Paper Cold Cup', caseQty: 1000, palletQty: 24, machineCompatibility: ['M32'] },
  { id: 'p7', sku: 'PET-H24', category: Category.PET_CONTAINER, size: '24oz', spec: 'PET Hinged Container', caseQty: 1000, palletQty: 24, machineCompatibility: ['MH24'] },
  { id: 'p8', sku: 'PET-R24', category: Category.PET_CONTAINER, size: '24oz', spec: 'PET Rigid Container', caseQty: 1000, palletQty: 24, machineCompatibility: ['MR24'] },
  { id: 'p9', sku: 'PET-FILM-M', category: Category.PET_FILM, size: 'Master', spec: 'Clear PET Foil Roll', caseQty: 1, palletQty: 1, machineCompatibility: [] },
];

export const MACHINES: Machine[] = [
  { id: 'M10', name: 'Line 10oz (Hot)', type: 'Thermoformer', status: 'Online' },
  { id: 'M12', name: 'Line 12oz (Hot)', type: 'Thermoformer', status: 'Online' },
  { id: 'M16-A', name: 'Line 16oz-A (Multi)', type: 'Thermoformer', status: 'Online' },
  { id: 'M16-B', name: 'Line 16oz-B (Multi)', type: 'Thermoformer', status: 'Online' },
  { id: 'M22', name: 'Line 22oz (Cold)', type: 'Cup Former', status: 'Online' },
  { id: 'M32', name: 'Line 32oz (Cold)', type: 'Cup Former', status: 'Online' },
  { id: 'MH24', name: 'PET Hinged Line', type: 'Injection Molder', status: 'Online' },
  { id: 'MR24', name: 'PET Rigid Line', type: 'Injection Molder', status: 'Online' },
];

export const INITIAL_INVENTORY_PCS: Record<string, number> = {
  'p1': 0, 'p2': 0, 'p3': 0, 'p4': 0, 'p5': 0, 'p6': 0, 'p7': 0, 'p8': 0, 'p9': 0
};
