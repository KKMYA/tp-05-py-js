import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', loadComponent: () => import('./home/home.component').then(m => m.HomeComponent) },
    { path: 'details/:name', loadComponent: () => import('./details-recipe/details-recipe').then(m => m.DetailsRecipe) },
    { path: 'ajout', loadComponent: () => import('./recipe-form/recipe-form.component').then(m => m.RecipeFormComponent) },
    { path: 'edit/:name', loadComponent: () => import('./recipe-form/recipe-form.component').then(m => m.RecipeFormComponent) },
    { path: 'login', loadComponent: () => import('./login/login').then(m => m.Login) },
    { path: 'callback', loadComponent: () => import('./callback/callback').then(m => m.Callback) },
];
