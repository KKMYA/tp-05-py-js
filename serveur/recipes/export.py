import csv
from .models import Recipe

FIELDS = [
    'recipe_title', 'url', 'record_health', 'vote_count', 'rating', 'description',
    'cuisine', 'course', 'diet', 'prep_time', 'cook_time', 'ingredients',
    'instructions', 'author', 'tags', 'category',
]

class Writer:
    def write(self, value):
        return value

def generate_csv():
    writer = csv.writer(Writer())
    listRecipes = Recipe.objects.all().iterator(chunk_size=500)

    yield writer.writerow(FIELDS)
    for recipe in listRecipes:
        yield writer.writerow([getattr(recipe, field) for field in FIELDS])
