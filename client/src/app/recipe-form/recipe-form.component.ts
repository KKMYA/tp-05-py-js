import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { rxResource } from '@angular/core/rxjs-interop';
import { Recipe } from '../models/recipe';
import { RecipesService } from '../services/recipes-service';

@Component({
  selector: 'app-recipe-form',
  templateUrl: './recipe-form.component.html',
  styleUrl: './recipe-form.component.css',
})
export class RecipeFormComponent {

  private recipesService: RecipesService = inject(RecipesService);
  private router: Router = inject(Router);
  readonly name = input<string>();

  private readonly loaded = rxResource({
    params: () => this.name(),
    stream: ({ params }) => this.recipesService.getRecipe(params),
  });

  readonly recipe = computed<Recipe | null>(() => {
    if (this.loaded.hasValue())
      return this.loaded.value();
    return null;
  });

  readonly saving = signal(false);
  readonly errors = signal<string[]>([]);
  readonly loading = this.loaded.isLoading;

  onSubmit(event: Event) {
    if (this.saving()) return;
    const recipe = this.readForm(event.target as HTMLFormElement);
    const originalName = this.name();

    this.saving.set(true);
    this.errors.set([]);
    const request = originalName
      ? this.recipesService.editRecipe(originalName, recipe)
      : this.recipesService.addRecipe(recipe);
    request.subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => this.fail(err),
    });
  }

  onCancel() {
    this.router.navigate(['/']);
  }

  onDelete() {
    const name = this.name();
    if (!name || this.saving()) return;
    if (!window.confirm(`Supprimer « ${name} » ?`)) return;

    this.saving.set(true);
    this.errors.set([]);
    this.recipesService.deleteRecipe(name).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => this.fail(err),
    });
  }

  private readForm(form: HTMLFormElement) {
    const data = new FormData(form);
    const text = (field: string) => String(data.get(field) ?? '').trim();
    const minutes = (field: string) => (text(field) === '' ? null : Number(text(field)));

    return {
      recipe_title: text('recipe_title'),
      url: text('url'),
      record_health: this.recipe()?.record_health ?? '',
      description: text('description'),
      cuisine: text('cuisine'),
      course: text('course'),
      diet: text('diet'),
      prep_time: minutes('prep_time'),
      cook_time: minutes('cook_time'),
      ingredients: text('ingredients'),
      instructions: text('instructions'),
      author: text('author'),
      tags: text('tags'),
      category: text('category'),
    };
  }

  private fail(err: unknown): void {
    this.saving.set(false);
    this.errors.set(['Une erreur inattendue est survenue.']);
  }
}
