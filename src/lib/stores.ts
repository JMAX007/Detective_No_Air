import { writable } from 'svelte/store';

export interface Inventario {
  chave: boolean;
  pistola: boolean;
}

const inventarioInicial: Inventario = {
  chave: false,
  pistola: false
};

export const inventario = writable<Inventario>({ ...inventarioInicial });

export function resetarInventario(): void {
  inventario.set({ ...inventarioInicial });
}