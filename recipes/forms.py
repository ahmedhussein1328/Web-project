from django import forms
from django.core.exceptions import ValidationError
from django.forms import BaseInlineFormSet, inlineformset_factory

from .models import Ingredient, Recipe


class RecipeForm(forms.ModelForm):
    CUISINE_CHOICES = [
        ('', 'Select cuisine'),
        ('Egyptian', 'Egyptian'),
        ('Italian', 'Italian'),
        ('Asian', 'Asian'),
        ('Mexican', 'Mexican'),
        ('American', 'American'),
        ('Other', 'Other'),
    ]

    cuisine = forms.ChoiceField(
        choices=CUISINE_CHOICES,
        required=False,
        widget=forms.Select(attrs={'id': 'cuisine'}),
    )

    class Meta:
        model = Recipe
        fields = [
            'name',
            'course',
            'cuisine',
            'description',
            'image_url',
            'prep_time',
            'cook_time',
            'servings',
            'difficulty',
        ]
        widgets = {
            'name': forms.TextInput(attrs={
                'id': 'name',
                'placeholder': 'e.g. Koshary',
                'minlength': '3',
                'maxlength': '60',
                'required': True,
            }),
            'course': forms.Select(attrs={
                'id': 'course',
                'required': True,
            }),
            'description': forms.Textarea(attrs={
                'id': 'description',
                'rows': 5,
                'placeholder': 'Describe the recipe and preparation instructions (minimum 20 characters)',
                'minlength': '20',
                'required': True,
            }),
            'image_url': forms.TextInput(attrs={
                'id': 'image',
                'placeholder': 'https://example.com/photo.jpg or images/pasta.jpg',
            }),
            'prep_time': forms.NumberInput(attrs={
                'id': 'prep-time',
                'min': '1',
                'step': '1',
                'required': True,
            }),
            'cook_time': forms.NumberInput(attrs={
                'id': 'cook-time',
                'min': '0',
                'step': '1',
                'required': True,
            }),
            'servings': forms.NumberInput(attrs={
                'id': 'servings',
                'min': '1',
                'step': '1',
                'required': True,
            }),
            'difficulty': forms.Select(attrs={
                'id': 'difficulty',
                'required': True,
            }),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['course'].choices = [('', 'Select course')] + list(Recipe.COURSE_CHOICES)

    def clean_name(self):
        name = self.cleaned_data.get('name', '').strip()
        if len(name) < 3:
            raise ValidationError('Recipe name must be at least 3 characters.')
        if len(name) > 60:
            raise ValidationError('Recipe name cannot exceed 60 characters.')
        qs = Recipe.objects.filter(name__iexact=name)
        if self.instance and self.instance.pk:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise ValidationError('A recipe with this name already exists.')
        return name

    def clean_description(self):
        description = self.cleaned_data.get('description', '').strip()
        if len(description) < 20:
            raise ValidationError('Description must be at least 20 characters.')
        return description

    def clean_image_url(self):
        return self.cleaned_data.get('image_url', '').strip()


class IngredientForm(forms.ModelForm):
    class Meta:
        model = Ingredient
        fields = ['name', 'quantity']
        widgets = {
            'name': forms.TextInput(attrs={
                'class': 'ingredient-name-input',
                'placeholder': 'e.g. Rice',
                'minlength': '2',
                'maxlength': '40',
                'required': True,
            }),
            'quantity': forms.TextInput(attrs={
                'class': 'ingredient-quantity-input',
                'placeholder': 'e.g. 2 cups',
                'maxlength': '60',
                'required': True,
            }),
        }

    def clean_name(self):
        name = self.cleaned_data.get('name', '').strip()
        if len(name) < 2:
            raise ValidationError('Ingredient name must be at least 2 characters.')
        if len(name) > 40:
            raise ValidationError('Ingredient name cannot exceed 40 characters.')
        return name

    def clean_quantity(self):
        quantity = self.cleaned_data.get('quantity', '').strip()
        if not quantity:
            raise ValidationError('Quantity is required.')
        return quantity


class BaseIngredientFormSet(BaseInlineFormSet):
    def clean(self):
        super().clean()
        if any(self.errors):
            return

        seen_names = set()
        valid_count = 0

        for form in self.forms:
            if not form.cleaned_data:
                continue
            if self.can_delete and self._should_delete_form(form):
                continue

            name = form.cleaned_data.get('name', '').strip()
            quantity = form.cleaned_data.get('quantity', '').strip()

            if not name and not quantity:
                continue

            valid_count += 1
            lowered = name.lower()
            if lowered in seen_names:
                form.add_error('name', 'Duplicate ingredient name in the same recipe.')
                raise ValidationError('Duplicate ingredient names are not allowed within the same recipe.')
            seen_names.add(lowered)

        if valid_count < 1:
            raise ValidationError('At least one ingredient is required.')


IngredientFormSet = inlineformset_factory(
    Recipe,
    Ingredient,
    form=IngredientForm,
    formset=BaseIngredientFormSet,
    extra=1,
    min_num=1,
    validate_min=True,
    can_delete=True,
)
