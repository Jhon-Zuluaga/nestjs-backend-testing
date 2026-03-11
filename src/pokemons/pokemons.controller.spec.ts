import { Test, TestingModule } from '@nestjs/testing';
import { PokemonsController } from './pokemons.controller';
import { PokemonsService } from './pokemons.service';
import { PaginationDto } from 'src/shared/dtos/pagination.dto';
import { Pokemon } from './entities/pokemon.entity';
import { mock } from 'node:test';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';

const mockPokemons: Pokemon[] = [
   {
        "id": 1,
        "name": "bulbasaur",
        "type": "grass",
        "hp": 45,
        "sprites": [
            "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png",
            "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/1.png"
        ]
    }
];

describe('PokemonsController', () => {
  let controller: PokemonsController;
  let service: PokemonsService; 

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PokemonsController],
      providers: [PokemonsService],
    }).compile();

    controller = module.get<PokemonsController>(PokemonsController);
    service = module.get<PokemonsService>(PokemonsService); 
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  // PRUEBA INTEGRACIÓN
  it('should have called the service with correct parameter', async () => {
    const dto: PaginationDto = { limit: 10, page: 1};

    jest.spyOn(service, 'findAll');

    await controller.findAll(dto);
    //console.log(pokemons);
    expect(service.findAll).toHaveBeenCalled();
    expect(service.findAll).toHaveBeenCalledWith(dto);
  })

  // ESTO PARA PRUEBAS UNITARIAS
  it('should have called the service and check the result', async () => {
    const dto: PaginationDto = { limit: 10, page: 1};

    jest.spyOn(service, 'findAll').mockImplementation(() => Promise.resolve(mockPokemons));

    const pokemons = await controller.findAll(dto);
    expect(pokemons).toBe(mockPokemons);
    // console.log(pokemons);
   
  })

  it('should have called the service with the correct id (FindOne)', async () => {

    const id = "4";

    jest.spyOn(service, 'findOne').mockImplementation(() => Promise.resolve(mockPokemons[0]));
    
    const result = await controller.findOne(id);
    expect(service.findOne).toHaveBeenCalledWith(+id);   
    console.log(result)
  })

  it('should have called the service with the correct id and data (update)', async () => {
    const id = "4";
    const dto: UpdatePokemonDto = { name: "Pikachu" };

    jest.spyOn(service, 'update').mockImplementation(() => Promise.resolve(mockPokemons[0]));

    const result = await controller.update(id, dto);
    expect(service.update).toHaveBeenCalledWith(+id, dto);
    console.log(result);
  })

  it('should have called delete with the correct id (delete)', async() => {
    const id = "4";

    jest.spyOn(service, 'remove').mockImplementation(() => Promise.resolve(`This action removes a ${id} pokemon`));

    const result = await controller.remove(id);
    expect(service.remove).toHaveBeenCalledWith(+id);
    console.log(result);
  })

  it('should call create service method', async() => {  

    jest.spyOn(service, 'create').mockImplementation(() => Promise.resolve(mockPokemons[0]));

   await controller.create({
        name: "Pikachu",
        type: "Electric",
    }); 

    expect(service.create).toHaveBeenCalledWith({
       name: "Pikachu",
      type: "Electric",
    })
   
  })
});
