import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../../../src/app.module';
import { Pokemon } from 'src/pokemons/entities/pokemon.entity';
import { resolve } from 'path';

describe('Pokemons (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();
  });

  it('/pokemons (POST) - with no body ', async () => {
    const response = await request(app.getHttpServer()).post('/pokemons');

    const messageArray = response.body.message ?? [];
    //console.log(messageArray);

    expect(response.statusCode).toBe(400);

    expect(messageArray).toContain('name must be a string');
    expect(messageArray).toContain('name should not be empty');
    expect(messageArray).toContain('type must be a string');
    expect(messageArray).toContain('type should not be empty');
    //return request(app.getHttpServer())
    //   .post('/pokemons')
    //   .expect(200)
    //   .expect('Hello World!');
  });

  it('/pokemons (POST) - with valid body ', async () => {
    const response = await request(app.getHttpServer()).post('/pokemons').send({
      name: 'Pikachu',
      type: 'Electric',
      // hp: 10,
      // sprite: ['sprite2'],
    });
    //console.log(response.body);
    expect(response.statusCode).toBe(201);
    expect(response.body).toEqual({
      name: 'Pikachu',
      type: 'Electric',
      hp: 0,
      sprites: [],
      id: expect.any(Number),
    });
  });

  it('/pokemons (GET) should return 20 paginated pokemons ', async () => {
    const response = await request(app.getHttpServer())
      .get('/pokemons')
      .query({ limit: 20, page: 1 });

    expect(response.status).toBe(200);
    expect(response.body).toBeInstanceOf(Array);
    expect(response.body.length).toBe(20);

    (response.body as Pokemon[]).forEach((pokemon) => {
      expect(pokemon).toHaveProperty('id');
      expect(pokemon).toHaveProperty('name');
      expect(pokemon).toHaveProperty('type');
      expect(pokemon).toHaveProperty('hp');
      expect(pokemon).toHaveProperty('sprites');
    });

    //console.log(response);
  });

  it('/pokemons/:id (GET) should return a pokemon by ID ', async () => {
    const id = 2;

    const response = await request(app.getHttpServer()).get(`/pokemons/${id}`);

    expect(response.statusCode).toBe(200);

    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('name');
    expect(response.body).toHaveProperty('type');
    expect(response.body).toHaveProperty('hp');
    expect(response.body).toHaveProperty('sprites');

    expect(response.body).toEqual(
      expect.objectContaining({
        id: id,
      }),
    );

    //console.log(response);
  });

  it('/pokemons/:id (GET) should return not found', async () => {
    const id = 1000_000;

    const response = await request(app.getHttpServer()).get(`/pokemons/${id}`);

    expect(response.statusCode).toBe(404);
    expect(response.body.message).toBe(`Pokemon with id ${id} not found`);

    //console.log(response);
  });

  it('/pokemons/:id (UPDATE/PATCH) should update pokemon ', async () => {
    const id = 1;
    const dto = { name: 'Nada' };
    const response = await request(app.getHttpServer())
      .patch(`/pokemons/${id}`)
      .send(dto);

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        id: id,
        name: dto.name,
      }),
    );
    //console.log(response);
  });

  it('/pokemons/:id (UPDATE/PATCH) should throw an 404 error ', async () => {
        const id = 4_000_000;  
        const response = await request(app.getHttpServer())
        .patch(`/pokemons/${id}`)
        .send({});

        expect(response.statusCode).toBe(404);  
  });

   it('/pokemons/:id (DELETE) should delete pokemon ', async () => {
        const id = 1;  
        const response = await request(app.getHttpServer())
        .delete(`/pokemons/${id}`)
        
        //console.log(response);

        expect(response.statusCode).toBe(200);   
        //expect(response.text).toBe(`Pokemon  #bulbasaur removed`);
  });

  it('/pokemons/:id (DELETE) should return 404', async () => {
        const id = 1_000_000;  
        const response = await request(app.getHttpServer())
        .delete(`/pokemons/${id}`)
        
        //console.log(response);

        expect(response.statusCode).toBe(404);   
        //expect(response.text).toBe(`Pokemon  #bulbasaur removed`);
  });
});
