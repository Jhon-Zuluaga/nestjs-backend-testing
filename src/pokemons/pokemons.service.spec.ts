import { Test, TestingModule } from '@nestjs/testing';
import { PokemonsService } from './pokemons.service';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';

describe('PokemonsService', () => {
  // Variable que contiene la instancia del servicio
  let service: PokemonsService;

  // se ejecuta antes de cada test automaticamente para tener limpio en cada test
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PokemonsService],
    }).compile();

    service = module.get<PokemonsService>(PokemonsService);
  });

  // Test 1: Verifica que el servicio se instancio correctamente
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Test 2: verifica que create() retorna el mensaje correcto
  it('should created a new pokemon', async () => {
    const data = { name: 'Pikachu', type: 'Electric' };

    const result = await service.create(data);

    //console.log(result);
    expect(result).toEqual({
      hp: 0,
      id: expect.any(Number),
      name: 'Pikachu',
      sprites: [],
      type: 'Electric',
    });
  });

  it('should throw an error if Pokemon exists', async () => {
    const data = { name: 'Pikachu', type: 'Electric' };
    await service.create(data);

    try {
      await service.create(data);
      expect(true).toBeFalsy();
    } catch (error) {
      expect(error).toBeInstanceOf(BadRequestException);
      expect(error.message).toBe(
        `Pokemon with name ${data.name} already exists`,
      );
    }
  });

  // Test 3: verifica que findone() retornar el pokemon cuando el id existe
  it('should return pokemon if exists', async () => {
    const id = 4;

    const result = await service.findOne(4);

    //console.log(result)
  });

  // Test 4: Verifica que findone lanza error 404 cuando el id no existe
  it('should return 404 error if pokemon doesnt exists', async () => {
    const id = 400_000;

    await expect(service.findOne(id)).rejects.toThrow(NotFoundException);
    // 'rejects' → le decimos a Jest que esperamos que la Promise sea rechazada (error).
    // 'toThrow(NotFoundException)' → verificamos que el error sea del tipo NotFoundException (404).
    // Si el servicio no lanza error, este test FALLA.

    await expect(service.findOne(id)).rejects.toThrow(
      `Pokemon with id ${id} not found`,
    );
    // Segunda verificación: además del tipo de error,
    // verificamos que el MENSAJE sea exactamente:
    // "Pokemon with id 400000 not found"
    // Esto asegura que el mensaje de error es descriptivo y correcto.
  });

  it('should return a Pokemon from cache', async () => {
    const id = 1;

    await service.findOne(id); // 1ra vez → va a la API, guarda en cache

    const cacheSpy = jest.spyOn(service.pokemonsCache, 'get'); // spy DESPUÉS

    await service.findOne(id); // 2da vez → viene del cache → llama get() 1 sola vez

    expect(cacheSpy).toHaveBeenCalledTimes(1); // ✅
  });

  it('should check properties of the pokemon', async () => {
    const id = 4;
    const pokemon = await service.findOne(id);

    expect(pokemon).toHaveProperty('id');
    expect(pokemon).toHaveProperty('name');
    // console.log({ pokemon });

    expect(pokemon).toEqual(
      expect.objectContaining({
        id: id,
        hp: expect.any(Number),
      }),
    );
  });

  it('should find all pokemons and cache them', async () => {
    const pokemons = await service.findAll({ limit: 10, page: 1 });

    expect(pokemons).toBeInstanceOf(Array);
    expect(pokemons.length).toBe(10);

    expect(service.paginatedPokemonsCache.has('10-1')).toBeTruthy();
    expect(service.paginatedPokemonsCache.get('10-1')).toBe(pokemons);
  });

  it('should return pokemons from cache', async () => {
    const cacheSpy = jest.spyOn(service.paginatedPokemonsCache, 'get');
    const fetchSpy = jest.spyOn(global, 'fetch');

    await service.findAll({ limit: 10, page: 1 });
    await service.findAll({ limit: 10, page: 1 });

    expect(cacheSpy).toHaveBeenCalledTimes(1);
    expect(cacheSpy).toHaveBeenCalledWith('10-1');

    expect(fetchSpy).toHaveBeenCalledTimes(11);
  });

  it('should update a pokemon', async() => {
    const id = 1;
    const dto: UpdatePokemonDto = {name: 'Charmander 2'};

    const updatePokemon = await service.update(id,dto);
    console.log(updatePokemon);
  })

  it('should not update pokemon if not exists', async() => {
    const id = 1_000_000;
    const dto: UpdatePokemonDto = {name: 'Charmander 2'};

    try {
        await service.update(id, dto);
        expect(true).toBeFalsy();
    } catch (error) {
        expect(error).toBeInstanceOf(NotFoundException);
        expect(error.message).toBe(`Pokemon with id ${id} not found`);
    }

    //const updatePokemon = await service.update(id,dto);
    //expect(service.update(id, dto)).toThrow(NotFoundException);
  })

  it('should remove pokemon from cache', async() => {
    const id = 1;
    await service.findOne(id);

    await service.remove(id);

    expect(service.pokemonsCache.get(id)).toBeUndefined();  
  })
});
