import { Pokemon } from "./pokemon.entity"

describe ('PokemonEntity', () => {
    it('should created a Pokemon instace', () =>{
        const pokemon = new Pokemon();
        expect(pokemon).toBeInstanceOf(Pokemon);
    })

    it('shloud have these properties', () => {
        const pokemon = new Pokemon();
        pokemon.id = 1;
        pokemon.name = "";
        pokemon.type = "";
        pokemon.hp = 20;
        pokemon.sprites = ['sprite.png', 'sprite2.png'];

        expect(JSON.stringify(pokemon)).toEqual("{\"id\":1,\"name\":\"\",\"type\":\"\",\"hp\":20,\"sprites\":[\"sprite.png\",\"sprite2.png\"]}");
    })
})