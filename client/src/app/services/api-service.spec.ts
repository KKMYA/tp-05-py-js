import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { ApiService } from './api-service';
import { Recipe, RecipeInput } from '../models/recipe';

const recipe: Recipe = {
  id: 1,
  recipe_title: 'Tarte aux pommes',
  url: '',
  record_health: '',
  vote_count: 2,
  rating: 4,
  description: 'Dessert maison',
  cuisine: 'Française',
  course: 'Dessert',
  diet: '',
  prep_time: 20,
  cook_time: 40,
  ingredients: 'Pommes',
  instructions: 'Cuire',
  author: 'Alice',
  tags: 'sucré',
  category: 'Dessert',
};

const recipeInput: RecipeInput = {
  recipe_title: recipe.recipe_title,
  url: recipe.url,
  record_health: recipe.record_health,
  description: recipe.description,
  cuisine: recipe.cuisine,
  course: recipe.course,
  diet: recipe.diet,
  prep_time: recipe.prep_time,
  cook_time: recipe.cook_time,
  ingredients: recipe.ingredients,
  instructions: recipe.instructions,
  author: recipe.author,
  tags: recipe.tags,
  category: recipe.category,
};

describe('ApiService', () => {
  let service: ApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('gets all recipes', () => {
    service.getAllRecipes().subscribe((result) => expect(result).toEqual([recipe]));

    const request = http.expectOne('http://127.0.0.1:8000/api/recipes/');
    expect(request.request.method).toBe('GET');
    request.flush([recipe]);
  });

  it('gets, modifies and deletes a recipe by encoded name', () => {
    service.getRecipeByName('Tarte & Pommes').subscribe((result) => expect(result).toEqual(recipe));
    const getRequest = http.expectOne('http://127.0.0.1:8000/api/recipes/name/Tarte%20%26%20Pommes/');
    expect(getRequest.request.method).toBe('GET');
    getRequest.flush(recipe);

    service.modifyRecipe('Tarte & Pommes', recipeInput).subscribe((result) => expect(result).toEqual(recipe));
    const putRequest = http.expectOne('http://127.0.0.1:8000/api/recipes/name/Tarte%20%26%20Pommes/');
    expect(putRequest.request.method).toBe('PUT');
    expect(putRequest.request.body).toEqual(recipeInput);
    putRequest.flush(recipe);

    service.deleteRecipe('Tarte & Pommes').subscribe();
    const deleteRequest = http.expectOne('http://127.0.0.1:8000/api/recipes/name/Tarte%20%26%20Pommes/');
    expect(deleteRequest.request.method).toBe('DELETE');
    deleteRequest.flush(null);
  });

  it('adds a recipe', () => {
    service.addRecipe(recipeInput).subscribe((result) => expect(result).toEqual(recipe));

    const request = http.expectOne('http://127.0.0.1:8000/api/recipes/');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(recipeInput);
    request.flush(recipe);
  });

  it('votes for a recipe', () => {
    service.voteRecipe('Tarte aux pommes').subscribe((result) => expect(result).toEqual(recipe));

    const request = http.expectOne('http://127.0.0.1:8000/api/recipes/vote/Tarte%20aux%20pommes/');
    expect(request.request.method).toBe('PUT');
    request.flush(recipe);
  });
});
