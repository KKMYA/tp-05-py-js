import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';

import { DetailsRecipe } from './details-recipe';
import { RecipesService } from '../services/recipes-service';
import { AuthService } from '../services/auth-service';
import { Recipe } from '../models/recipe';

describe('DetailsRecipe', () => {
  let component: DetailsRecipe;
  let fixture: ComponentFixture<DetailsRecipe>;

  beforeEach(async () => {
    const recipe: Recipe = {
      id: 1,
      recipe_title: 'Tarte aux pommes',
      url: '',
      record_health: '',
      vote_count: 0,
      rating: 4,
      description: 'Dessert',
      cuisine: 'Française',
      course: 'Dessert',
      diet: '',
      prep_time: 20,
      cook_time: 40,
      ingredients: 'Pommes|Pâte',
      instructions: 'Cuire|Déguster',
      author: 'Alice',
      tags: 'sucré, fruit',
      category: 'Dessert',
    };

    await TestBed.configureTestingModule({
      imports: [DetailsRecipe],
      providers: [
        provideRouter([]),
        { provide: RecipesService, useValue: { getRecipe: vi.fn(() => of(recipe)), deleteRecipe: vi.fn(() => of(undefined)) } },
        { provide: AuthService, useValue: { isAuthenticated: vi.fn(() => false) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DetailsRecipe);
    fixture.componentRef.setInput('name', 'Tarte aux pommes');
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads and parses the recipe', () => {
    expect(component.recipe()?.recipe_title).toBe('Tarte aux pommes');
    expect(component.ingredients()).toEqual(['Pommes', 'Pâte']);
    expect(component.steps()).toEqual(['Cuire', 'Déguster']);
    expect(component.formatMinutes(90)).toBe('1 h 30');
  });
});
