import { Component, computed, inject, Signal, signal, WritableSignal } from '@angular/core';

import { Recipe } from '../models/recipe';
import { RecipesService } from '../services/recipes-service';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth-service';

const EMOJI: Record<string, string> = {
  Entrée: '🥗',
  Plat: '🍲',
  Dessert: '🍰',
  Boisson: '🍹',
};

@Component({
  selector: 'app-home',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {

  private recipesService: RecipesService = inject(RecipesService);
  authService: AuthService = inject(AuthService);

  readonly query = signal('');
  readonly isSearching = computed(() => this.query().trim().length > 0);

  featured = computed(() => {
    const term = this.normalize(this.query());
    if (!term) {
      return this.recipesService.getListRecipes().slice(0, 3);
    }
    return [];
  });

  readonly others = computed(() => {
    const term = this.normalize(this.query());
    if (!term) {
      return this.recipesService.getListRecipes().slice(3, 20);
    }
    return this.recipesService.getListRecipes().filter((recipe) =>
      this.normalize(
        [recipe.recipe_title, recipe.category, recipe.author, recipe.tags, recipe.cuisine].join(' '),
      ).includes(term),
    );
  });

  onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  clear(): void {
    this.query.set('');
  }

  emoji(recipe: Recipe): string {
    return EMOJI[recipe.category] ?? '🍽️';
  }

  totalTime(recipe: Recipe): number {
    return (recipe.prep_time ?? 0) + (recipe.cook_time ?? 0);
  }

  stars(recipe: Recipe): string {
    const full = Math.round(recipe.rating);
    return '★'.repeat(full) + '☆'.repeat(5 - full);
  }

  private normalize(text: string): string {
    return text.normalize('NFD').replace(/œ/gi, 'oe').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  }
}
