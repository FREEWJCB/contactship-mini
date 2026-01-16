import { NotFoundException } from '@nestjs/common';

// Excepción personalizada para indicar que un modelo/entidad no existe.
// Se utiliza en repositorios para estandarizar errores tipo 404.
export class ModelNotFoundException extends NotFoundException {
  constructor(modelName: string, identifier: string) {
    super(`${modelName} with identifier ${identifier} not found`);
  }
}
