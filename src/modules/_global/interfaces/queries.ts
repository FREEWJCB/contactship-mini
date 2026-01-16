// Tipo auxiliar para consultas simples { key, value } usadas en repositorios.
export interface FindKeyValue<T> {
  key?: keyof T;
  value: unknown;
}

// Type guard que detecta si un valor coincide con `FindKeyValue<T>`.
// Evitamos `any` y hacemos comprobaciones seguras sobre la estructura.
export function isFindKeyValue<T>(v: unknown): v is FindKeyValue<T> {
  return (
    typeof v === 'object' &&
    v !== null &&
    'value' in (v as Record<string, unknown>) &&
    ('key' in (v as Record<string, unknown>) ||
      !('key' in (v as Record<string, unknown>)))
  );
}
