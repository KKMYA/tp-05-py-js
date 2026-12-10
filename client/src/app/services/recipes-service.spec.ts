import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { ApiService } from './api-service';
import { RecipesService } from './recipes-service';
import { Recipe, RecipeInput } from '../models/recipe';

const recipe = (id: number, title: string, rating: number): Recipe => ({
  id,
  recipe_title: title,
  url: '',
  record_health: '',
  vote_count: 0,
  rating,
  description: '',
  cuisine: '',
  course: '',
  diet: '',
  prep_time: null,
  cook_time: null,
  ingredients: 'test',
  instructions: 'test',
  author: 'Auteur',
  tags: '',
  category: 'Plat',
});

const input: RecipeInput = {
  recipe_title: 'Nouvelle recette',
  url: '',
  record_health: '',
  description: '',
  cuisine: '',
  course: '',
  diet: '',
  prep_time: null,
  cook_time: null,
  ingredients: 'test',
  instructions: 'test',
  author: 'Auteur',
  tags: '',
  category: 'Plat',
};

describe('RecipesService', () => {
  let service: RecipesService;
  let api: {
    getAllRecipes: ReturnType<typeof vi.fn>;
    getRecipeByName: ReturnType<typeof vi.fn>;
    addRecipe: ReturnType<typeof vi.fn>;
    modifyRecipe: ReturnType<typeof vi.fn>;
    deleteRecipe: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    api = {
      getAllRecipes: vi.fn(() => of({ results: [recipe(1, 'Faible', 2), recipe(2, 'Top', 5)] })),
      getRecipeByName: vi.fn((name: string) => of(recipe(1, name, 4))),
      addRecipe: vi.fn((value: RecipeInput) => of(recipe(3, value.recipe_title, 0))),
      modifyRecipe: vi.fn((_name: string, value: RecipeInput) => of({ ...recipe(1, value.recipe_title, 4), id: 1 })),
      deleteRecipe: vi.fn(() => of(undefined)),
    };

    TestBed.configureTestingModule({ providers: [{ provide: ApiService, useValue: api }] });
    service = TestBed.inject(RecipesService);
  });

  it('should be created and initialize the list', () => {
    expect(service).toBeTruthy();
    expect(api.getAllRecipes).toHaveBeenCalled();
    expect(service.listRecipes().map((item) => item.recipe_title)).toEqual(['Faible', 'Top']);
  });

  it('returns recipes ordered by rating', () => {
    expect(service.getListRecipes().map((item) => item.recipe_title)).toEqual(['Top', 'Faible']);
  });

  it('gets a recipe by name', () => {
    service.getRecipe('Tarte').subscribe((result) => expect(result.recipe_title).toBe('Tarte'));
    expect(api.getRecipeByName).toHaveBeenCalledWith('Tarte');
  });

  it('adds a recipe to the local list', () => {
    service.addRecipe(input).subscribe();

    expect(api.addRecipe).toHaveBeenCalledWith(input);
    expect(service.listRecipes().some((item) => item.recipe_title === 'Nouvelle recette')).toBe(true);
  });

  it('updates a recipe in the local list', () => {
    const updated = { ...recipe(1, 'Renommée', 4), id: 1 };
    api.modifyRecipe.mockReturnValue(of(updated));

    service.editRecipe('Faible', input).subscribe();

    expect(service.listRecipes().find((item) => item.id === 1)?.recipe_title).toBe('Renommée');
  });

  it('removes a recipe from the local list', () => {
    service.deleteRecipe('top').subscribe();

    expect(api.deleteRecipe).toHaveBeenCalledWith('top');
    expect(service.listRecipes().map((item) => item.recipe_title)).toEqual(['Faible']);
  });
});
