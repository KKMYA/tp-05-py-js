from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import Recipe


class RecipeSerializer(serializers.ModelSerializer):
    recipe_title = serializers.CharField(
        max_length=255,
        validators=[
            UniqueValidator(
                queryset=Recipe.objects.all(),
                lookup='iexact',
                message='Une recette portant ce nom existe déjà.',
            )
        ],
    )

    class Meta:
        model = Recipe
        fields = [
            'id', 'recipe_title', 'url', 'record_health', 'vote_count', 'rating', 'description',
            'cuisine', 'course', 'diet', 'prep_time', 'cook_time', 'ingredients', 'instructions',
            'author', 'tags', 'category',
        ]
        read_only_fields = ['id', 'vote_count', 'rating']



class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(max_length=150, trim_whitespace=False)
