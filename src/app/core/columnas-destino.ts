import { blobExcel } from './excel';
import { Destino } from './models';
import { CAMPOS_DESTINO, etiquetaTipo, fechaCorta } from './texto';

export interface ColumnaDestino {
  clave: string;
  etiqueta: string;
}

const CAMPOS = new Set(CAMPOS_DESTINO.map((campo) => campo.campo));

const EJEMPLOS_PLANTILLA: Record<string, string>[] = [
  {
    codigo_externo: 'G-001',
    campana: 'Campaña Norte',
    fecha: '2026-11-22',
    tipo_servicio: 'ENTREGA',
    motivo_servicio: 'Pedido del cliente',
    documento_receptor: '12345678',
    nombre_receptor: 'Ana',
    apellido_receptor: 'Diaz',
    telefono_receptor: '999999995',
    direccion: 'Av. Ejemplo',
    distrito: 'Miraflores',
    referencia: 'Frente al parque',
    latitud: '-12.1211',
    longitud: '-77.0297',
  },
  {
    codigo_externo: 'T-001',
    fecha: '2026-11-22',
    tipo_servicio: 'TRASLADO',
    motivo_servicio: 'Traslado entre sedes',
    codigo_sede: 'SEDE-01',
  },
];

export function plantillaDestinos(): Blob {
  const encabezado = CAMPOS_DESTINO.map((campo) => campo.campo);
  const filas = EJEMPLOS_PLANTILLA.map((ejemplo) => encabezado.map((campo) => ejemplo[campo] ?? ''));
  return blobExcel('Destinos', [encabezado, ...filas]);
}

export function columnasExcel(filas: readonly Record<string, string>[]): ColumnaDestino[] {
  const extras: string[] = [];
  const vistas = new Set<string>();
  for (const fila of filas) {
    for (const clave of Object.keys(fila)) {
      if (CAMPOS.has(clave) || vistas.has(clave)) continue;
      vistas.add(clave);
      extras.push(clave);
    }
  }
  return [
    ...CAMPOS_DESTINO.map((campo) => ({ clave: campo.campo, etiqueta: campo.etiqueta })),
    ...extras.map((clave) => ({ clave, etiqueta: clave })),
  ];
}

export function valoresExcel(destino: Destino, codigoSede = ''): Record<string, string> {
  const fila: Record<string, string> = {};
  for (const campo of CAMPOS_DESTINO) {
    fila[campo.campo] = textoCampo(destino, campo.campo, codigoSede);
  }
  for (const [clave, valor] of Object.entries(destino.datos_extra ?? {})) {
    if (CAMPOS.has(clave)) continue;
    fila[clave] = textoPlano(valor);
  }
  return fila;
}

function textoCampo(destino: Destino, clave: string, codigoSede: string): string {
  switch (clave) {
    case 'codigo_externo':
      return textoPlano(destino.codigo_externo);
    case 'campana':
      return textoPlano(destino.campana);
    case 'fecha':
      return fechaCorta(destino.fecha);
    case 'tipo_servicio':
      return etiquetaTipo(destino.tipo_servicio);
    case 'motivo_servicio':
      return textoPlano(destino.motivo_servicio);
    case 'documento_receptor':
      return textoPlano(destino.documento_receptor);
    case 'nombre_receptor':
      return textoPlano(destino.nombre_receptor);
    case 'apellido_receptor':
      return textoPlano(destino.apellido_receptor);
    case 'telefono_receptor':
      return textoPlano(destino.telefono_receptor);
    case 'direccion':
      return textoPlano(destino.direccion);
    case 'distrito':
      return textoPlano(destino.distrito);
    case 'referencia':
      return textoPlano(destino.referencia);
    case 'latitud':
      return textoPlano(destino.latitud);
    case 'longitud':
      return textoPlano(destino.longitud);
    case 'observaciones':
      return textoPlano(destino.observaciones);
    case 'codigo_sede':
      return textoPlano(codigoSede);
    default:
      return '—';
  }
}

function textoPlano(valor: unknown): string {
  if (valor == null) return '—';
  if (typeof valor === 'number') return Number.isFinite(valor) ? String(valor) : '—';
  if (typeof valor === 'boolean') return valor ? 'Sí' : 'No';
  if (typeof valor === 'string') return valor.trim() || '—';
  try {
    const json = JSON.stringify(valor);
    return json && json !== '{}' && json !== '[]' ? json : '—';
  } catch {
    return '—';
  }
}
