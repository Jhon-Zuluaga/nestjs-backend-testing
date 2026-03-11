// Para que los decoradores de class-validator funcionen
import 'reflect-metadata';

/*Funcion que ejecuta las validaciones definidas 
  con decoradores en el DTo @Min @IsNumber
*/
import { validate } from "class-validator";

// El dto que vamos a testear.
import { PaginationDto } from "./pagination.dto"

/* Convierte un objeto plano {limit: '10'}
   en una instancia real de clase dto
   como convertir strings a numbers
*/
import { plainToInstance } from 'class-transformer';


describe('PaginationDto', () => {
    /* Test 1: Verifica que el dto sea valido sin asignar ningun valor
       Funciona si los campos son opciones o tienen valores defecto
    */
    it('should validate with default values', async () =>{
        // Creamos instancia vacia del dto
        const dto = new PaginationDto();

        //dto.limit = -10; // Ejemplos de valores invalidos
        //dto.page = -1;

        // Ejecutamos las validaciones del dto
        const errors = await validate(dto);
        //console.log(errors);

        //Esperamos que no haya errores, ya q no pusimos valores invalidos
        expect(errors.length).toBe(0);
    });


    // Test 2: Verifica que el DTO acepte valores validos correctamente 
    
    it('should validate with valid data', async () => {
        const dto = new PaginationDto();
        dto.limit = 10;
        dto.page = 2;

        const  errors = await validate(dto);
        console.log(errors);
        expect(errors.length).toBe(0);
        // Con valores validos. no debe haber ningun error de validacion
    });


    // Test 3: Verifica que el DTO rechaza un valor negativo en Page
    it('should not validate with invalidate page', async () => {
        const dto = new PaginationDto();
        dto.page = -20;

        // Esperamos que haya almenos un error el de "page"
        const errors = await validate(dto);
        
        // Debe haber 1 o mas errores de validacion
        expect(errors.length).toBeGreaterThanOrEqual(1);

        // Recorremos cada error encontrado para verificar que sea el esperado
        errors.forEach((error) => {
            if(error.property === 'page'){
                expect(error.constraints?.min).toBeDefined();
            }else{
                expect(true).toBeFalsy();
            } // Se verifica que haya error en page, si no el test falla a proposito
        })
    });


    // Test 4:   Verifica que el DTO rechaza un valor negativo en "Limit"
    it('should not validate with invalidate limit', async () => {
       const dto = new PaginationDto();
        dto.limit = -1;

        const errors = await validate(dto);
        
        expect(errors.length).toBeGreaterThanOrEqual(1);

        errors.forEach((error) => {
            if(error.property === 'limit'){
                expect(error.constraints?.min).toBeDefined();
            }else{
                expect(true).toBeFalsy();
            }
        })
    });

    
    //Test 5: Verifica que string que lleguen se transformen tipo number
    // Ejemplo: /pokemons?limit=10&page=2 -> llega como string
    it('should conver string into numbers', async () => {
        
        const input = { limit: '10', page: '2'};
        const dto = plainToInstance(PaginationDto, input);

        const errors = await validate(dto);

        expect(errors.length).toBe(0);
        expect(dto.limit).toBe(10);
        expect(dto.page).toBe(2);
    });
})