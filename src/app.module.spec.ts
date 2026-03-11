import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PokemonsModule } from './pokemons/pokemons.module';
import { AppModule } from './app.module';

describe('AppModule', () => {
  let appController: AppController;
  let appService: AppService;
  let pokemonsModule: PokemonsModule;

  beforeEach(async () => {
    const moduleref: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    appController = moduleref.get<AppController>(AppController);
    appService = moduleref.get<AppService>(AppService);
    pokemonsModule = moduleref.get<PokemonsModule>(PokemonsModule);

  });

  it('should be defined with proper elements', () => {
        expect(appController).toBeDefined();
        expect(appService).toBeDefined();
        expect(pokemonsModule).toBeDefined();
  })
});
