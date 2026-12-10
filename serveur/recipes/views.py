from django.db.models import F
from rest_framework import viewsets
from rest_framework.generics import get_object_or_404
from rest_framework.permissions import SAFE_METHODS
from rest_framework.response import Response
from oauth2_provider.contrib.rest_framework import TokenHasScope

from .models import Recipe
from .serializers import RecipeSerializer


class PublicReadTokenWrite(TokenHasScope):

    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return super().has_permission(request, view)


class RecipeViewSet(viewsets.ModelViewSet):
    queryset = Recipe.objects.all()
    serializer_class = RecipeSerializer
    permission_classes = [PublicReadTokenWrite]
    required_scopes = ['write']

    def get_object(self):
        recipe = get_object_or_404(self.get_queryset(), recipe_title__iexact=self.kwargs['name'])
        self.check_object_permissions(self.request, recipe)
        return recipe

    def _list(self, queryset):
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        return Response(self.get_serializer(queryset, many=True).data)

    def by_author(self, request, author):
        return self._list(self.get_queryset().filter(author__iexact=author))

    def by_category(self, request, category):
        return self._list(self.get_queryset().filter(category__iexact=category))

    def sort_by_rating(self, request):
        return self._list(self.get_queryset().order_by('-rating'))

    def sort_by_prep_time(self, request):
        return self._list(self.get_queryset().order_by('prep_time'))

    def vote(self, request, name):
        recipe = self.get_object()
        Recipe.objects.filter(pk=recipe.pk).update(vote_count=F('vote_count') + 1)
        recipe.refresh_from_db()
        return Response(self.get_serializer(recipe).data)
