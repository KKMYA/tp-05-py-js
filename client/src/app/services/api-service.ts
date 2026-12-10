import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Recipe, RecipeInput } from '../models/recipe';

@Injectable({
  providedIn: 'root',
})
export class ApiService {

  private http = inject(HttpClient);
  private apiURL: string = 'http://127.0.0.1:8000/api/recipes/';

  private encodeName(name: string): string {
    return `${this.apiURL}name/${encodeURIComponent(name)}/`;
  }

  getAllRecipes() {
    return this.http.get<Recipe[]>(this.apiURL);
  }

  getRecipeByName(name: string) {
    return this.http.get<Recipe>(this.encodeName(name));
  }

  voteRecipe(name: string) {
    return this.http.put<Recipe>(`${this.apiURL}vote/${encodeURIComponent(name)}/`, {});
  }

  addRecipe(recipe: RecipeInput) {
    return this.http.post<Recipe>(this.apiURL, recipe);
  }

  modifyRecipe(originalName: string, recipe: RecipeInput) {
    return this.http.put<Recipe>(this.encodeName(originalName), recipe);
  }

  deleteRecipe(name: string) {
    return this.http.delete<void>(this.encodeName(name));
  }
}
