from django.conf import settings
from django.core.validators import MinLengthValidator
from django.db import models
from django.db.models import UniqueConstraint
from django.db.models.functions import Lower


class Recipe(models.Model):
    COURSE_APPETIZER = 'Appetizer'
    COURSE_MAIN = 'Main Course'
    COURSE_DESSERT = 'Dessert'
    COURSE_CHOICES = [
        (COURSE_APPETIZER, 'Appetizer'),
        (COURSE_MAIN, 'Main Course'),
        (COURSE_DESSERT, 'Dessert'),
    ]

    DIFFICULTY_CHOICES = [
        ('Easy', 'Easy'),
        ('Medium', 'Medium'),
        ('Hard', 'Hard'),
    ]

    name = models.CharField(
        max_length=60,
        validators=[MinLengthValidator(3)],
    )
    course = models.CharField(
        max_length=20,
        choices=COURSE_CHOICES,
    )
    description = models.TextField(
        validators=[MinLengthValidator(20)],
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='recipes',
    )

    # Optional presentation fields preserving Phase 2 UI layout
    cuisine = models.CharField(max_length=40, blank=True, default='')
    image_url = models.CharField(max_length=300, blank=True, default='')
    prep_time = models.PositiveIntegerField(default=15)
    cook_time = models.PositiveIntegerField(default=20)
    servings = models.PositiveIntegerField(default=2)
    difficulty = models.CharField(
        max_length=10,
        choices=DIFFICULTY_CHOICES,
        default='Medium',
    )

    class Meta:
        ordering = ['id']
        constraints = [
            UniqueConstraint(Lower('name'), name='unique_recipe_name_ci'),
        ]

    @property
    def total_time(self):
        return (self.prep_time or 0) + (self.cook_time or 0)

    def __str__(self):
        return self.name


class Ingredient(models.Model):
    recipe = models.ForeignKey(
        Recipe,
        on_delete=models.CASCADE,
        related_name='ingredients',
    )
    name = models.CharField(
        max_length=40,
        validators=[MinLengthValidator(2)],
    )
    quantity = models.CharField(max_length=60)

    class Meta:
        ordering = ['id']

    def __str__(self):
        return f"{self.quantity} {self.name}".strip()


class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='favorites',
    )
    recipe = models.ForeignKey(
        Recipe,
        on_delete=models.CASCADE,
        related_name='favorited_by',
    )

    class Meta:
        constraints = [
            UniqueConstraint(
                fields=['user', 'recipe'],
                name='unique_user_recipe_favorite',
            ),
        ]

    def __str__(self):
        return f"{self.user.username} - {self.recipe.name}"
