import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth-service';
import { RecipesService } from '../services/recipes-service';
import { Recipe } from '../models/recipe';

const EMOJI: Record<string, string> = {
  Entrée: '🥗',
  Plat: '🍲',
  Dessert: '🍰',
  Boisson: '🍹',
};

@Component({
  selector: 'app-details-recipe',
  imports: [RouterLink],
  templateUrl: './details-recipe.html',
  styleUrl: './details-recipe.css',
})
export class DetailsRecipe {

  private recipesService: RecipesService = inject(RecipesService);
  private router: Router = inject(Router);
  authService: AuthService = inject(AuthService);
  readonly name = input.required<string>();

  private readonly loaded = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.recipesService.getRecipe(params),
  });

  readonly recipe = computed<Recipe | null>(() => {
    if (this.loaded.hasValue())
      return this.loaded.value();
    return null;
  });

  readonly error = signal<string | null>(null);

  readonly ingredients = computed(() => {
    if (this.recipe()) {
      return this.recipe()?.ingredients.split(/\r?\n|\|/).map((line) => line.trim()).filter(Boolean);
    }
    return '';
  });
  readonly steps = computed(() => {
    if (this.recipe()) {
      return this.recipe()?.instructions.split(/\r?\n|\|/).map((line) => line.trim()).filter(Boolean);
    }
    return '';
  });
  readonly tags = computed(() => {
    if (this.recipe()) {
      return this.recipe()?.tags.split(',').map((tag) => tag.trim()).filter(Boolean);
    }
    return '';
  });

  readonly totalTime = computed(() => {
    return this.recipe() && (this.recipe()?.prep_time != null || this.recipe()?.cook_time != null)
      ? (this.recipe()?.prep_time ?? 0) + (this.recipe()?.cook_time ?? 0) : null;
  });
  readonly ratingPercent = computed(() => ((this.recipe()?.rating ?? 0) / 5) * 100);
  readonly emoji = computed(() => EMOJI[this.recipe()?.category ?? ''] ?? '🍽️');

  formatMinutes(minutes: number | null): string {
    if (minutes == null)
      return '—';
    const hours = Math.floor(minutes / 60);
    const rest = minutes % 60;
    if (hours < 1)
      return `${rest} min`;
    if (rest > 0)
      return `${hours} h ${rest}`;
    return `${hours} h`;
  }

  onDelete(): void {
    const recipe = this.recipe();
    if (!recipe) return;
    if (!window.confirm(`Supprimer « ${recipe.recipe_title} » ?`)) return;

    this.error.set(null);
    this.recipesService.deleteRecipe(recipe.recipe_title).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        this.error.set(this.describe(err));
      },
    });
  }

  private describe(err: unknown): string {
    if (!(err instanceof HttpErrorResponse)) return 'Une erreur inattendue est survenue.';
    switch (err.status) {
      case 0:
        return 'Impossible de joindre le serveur. Vérifiez votre connexion internet.';
      case 401:
        return 'Vous devez vous connecter pour supprimer cette recette.';
      case 403:
        return "Vous n'avez pas le droit de supprimer cette recette.";
      case 404:
        return 'Cette recette a déjà été supprimée.';
      default:
        return 'Le serveur a rencontré une erreur. Réessayez plus tard.';
    }
  }
}
