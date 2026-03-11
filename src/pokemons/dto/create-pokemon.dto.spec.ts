import 'reflect-metadata';

import { validate } from 'class-validator';
import { CreatePokemonDto } from './create-pokemon.dto';

describe('CreatePokemonDto', () => {
  // Test 1: Verifica que el DTo es valido cuando se llena los campos requerido
  it('should be valid with correct data', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'Pepito';
    dto.type = 'mitical';

    const errors = await validate(dto);
    expect(errors.length).toBe(0);
    // Con los campos completos y validos, no debe haber errores.
  });

  // Test 2: Verifica que el DTO falla si "name" no está presente
  it('should be invalid if name is not present', async () => {
    const dto = new CreatePokemonDto();

    //dto.name = "Pepito"; -> Comentado para simular que falta
    dto.type = 'mitical';

    const errors = await validate(dto);

    // buscamos en el array de errores si hay un "name"
    const nameError = errors.find((error) => error.property === 'name');
    // Esperamos que exista un error name porque no lo asignamos
    expect(nameError).toBeDefined();
  });

  // Test 3: Verifica que el DTO falla si type no esta presente
  it('should be invalid if type is not present', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'Pepito';
    //dto.type = "mitical";

    const errors = await validate(dto);

    const typeError = errors.find((error) => error.property === 'type');
    expect(typeError).toBeDefined();
  });

  // Test 4: Verifica que "hp" no puede ser numero negativo
  it('should hp must be positive number', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'Pepito';
    dto.type = 'mitical';
    dto.hp = -10;

    const errors = await validate(dto);
    // Buscamos si hay error especifico de "hp"
    const hperror = errors.find((error) => error.property === 'hp');
    // constraints objeto que describe QUÉ regla fallo
    const constraints = hperror?.constraints;

    expect(hperror).toBeDefined();
    // Verificamos que el error sea exacto por el constraint
    expect(constraints).toEqual({ min: 'hp must not be less than 0' });

    //console.log(errors);
  });

  // Test 5: Verifica que "sprites" rechaza valores que no sean strings
  it('should be invalid with non-string sprites', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'Pepito';
    dto.type = 'mitical';
    /* Asignamos numeros en vez de string
     as unknown as string fuerza a typs aceptarlo en compilacion
     pero class-validator lo rechazara en ejecucion
    */
    dto.sprites = [123, 1234] as unknown as string[];

    const errors = await validate(dto);
    // Buscamos si hay error en sprites
    const spritesError = errors.find((error) => error.property === 'sprites');
    //console.log(errors)
    expect(spritesError).toBeDefined();
  });

  // Test 6: Verifica que "sprites" acepta un array de strings
  it('should be valid with string sprites', async () => {
    const dto = new CreatePokemonDto();

    dto.name = 'Pepito';
    dto.type = 'mitical';
    dto.sprites = ['sprite1.png', 'sprite2.png'];

    const errors = await validate(dto);

    const spritesError = errors.find((error) => error.property === 'sprites');
    //console.log(errors)
    // Esperamos que no haya error en sprites poque los valores son strings
    expect(spritesError).toBe(undefined);
  });
});
