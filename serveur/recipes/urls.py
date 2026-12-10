from django.urls import path

from .views import RecipeViewSet


urlpatterns = [
    path('recipes/', RecipeViewSet.as_view({'get': 'list', 'post': 'create'}), name='recipe-list'),
    path('recipes/name/<path:name>/', RecipeViewSet.as_view({'get': 'retrieve', 'put': 'update', 'patch': 'partial_update', 'delete': 'destroy'}), name='recipe-by-name'),
    path('recipes/author/<path:author>/', RecipeViewSet.as_view({'get': 'by_author'}), name='recipes-by-author'),
    path('recipes/category/<path:category>/', RecipeViewSet.as_view({'get': 'by_category'}), name='recipes-by-category'),
    path('recipes/sort/rating/', RecipeViewSet.as_view({'get': 'sort_by_rating'}), name='recipe-sort-by-rating'),
    path('recipes/sort/prep_time/', RecipeViewSet.as_view({'get': 'sort_by_prep_time'}), name='recipe-sort-by-prep_time'),
    path('recipes/vote/<path:name>/', RecipeViewSet.as_view({'post': 'vote'}), name='vote'),
]
