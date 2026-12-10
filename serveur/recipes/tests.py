from django.db import IntegrityError, transaction
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Recipe
from .serializers import RecipeSerializer


class RecipeTestDataMixin:
    def setUp(self):
        super().setUp()
        self.recipe_a = Recipe.objects.create(
            recipe_title='Tarte aux pommes',
            url='https://example.com/tarte',
            rating=4.5,
            vote_count=3,
            description='Une tarte maison',
            cuisine='Française',
            course='Dessert',
            diet='',
            prep_time=20,
            cook_time=40,
            ingredients='Pommes|Pâte',
            instructions='Cuire au four',
            author='Alice',
            tags='sucré, fruit',
            category='Dessert',
        )
        self.recipe_b = Recipe.objects.create(
            recipe_title='Soupe de légumes',
            rating=3.0,
            vote_count=1,
            prep_time=10,
            cook_time=30,
            ingredients='Carottes|Poireaux',
            instructions='Faire cuire les légumes',
            author='Bob',
            tags='healthy',
            category='Plat',
            cuisine='Française',
        )


class RecipeModelTests(RecipeTestDataMixin, APITestCase):
    def test_str_returns_title(self):
        self.assertEqual(str(self.recipe_a), 'Tarte aux pommes')

    def test_recipe_title_is_unique_case_insensitively(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Recipe.objects.create(
                    recipe_title='TARTE AUX POMMES',
                    ingredients='test',
                    instructions='test',
                    author='Test',
                    category='Plat',
                )


class RecipeSerializerTests(RecipeTestDataMixin, APITestCase):
    def test_serializer_exposes_read_only_fields(self):
        data = RecipeSerializer(self.recipe_a).data

        self.assertEqual(data['id'], self.recipe_a.id)
        self.assertEqual(data['rating'], 4.5)
        self.assertEqual(data['vote_count'], 3)

    def test_serializer_rejects_duplicate_title_case_insensitively(self):
        serializer = RecipeSerializer(data={
            'recipe_title': 'tarte AUX pommes',
            'ingredients': 'test',
            'instructions': 'test',
            'author': 'Test',
            'category': 'Plat',
        })

        self.assertFalse(serializer.is_valid())
        self.assertIn('recipe_title', serializer.errors)


class RecipeEndpointTests(RecipeTestDataMixin, APITestCase):
    def test_list_recipes(self):
        response = self.client.get(reverse('recipe-list'))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 2)
        self.assertEqual(len(response.data['results']), 2)

    def test_retrieve_recipe_name_is_case_insensitive(self):
        response = self.client.get(reverse('recipe-by-name', kwargs={'name': 'tarte AUX pommes'}))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['recipe_title'], 'Tarte aux pommes')

    def test_filter_by_author(self):
        response = self.client.get(reverse('recipes-by-author', kwargs={'author': 'alice'}))

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['recipe_title'] for item in response.data['results']], ['Tarte aux pommes'])

    def test_filter_by_category(self):
        response = self.client.get(reverse('recipes-by-category', kwargs={'category': 'plat'}))

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['recipe_title'] for item in response.data['results']], ['Soupe de légumes'])

    def test_sort_by_rating(self):
        response = self.client.get(reverse('recipe-sort-by-rating'))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['results'][0]['recipe_title'], 'Tarte aux pommes')

    def test_sort_by_prep_time(self):
        response = self.client.get(reverse('recipe-sort-by-prep_time'))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['results'][0]['recipe_title'], 'Soupe de légumes')
