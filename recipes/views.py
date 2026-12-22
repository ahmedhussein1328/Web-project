from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_GET, require_POST

from accounts.decorators import role_required
from accounts.models import User

from .forms import IngredientFormSet, RecipeForm
from .models import Favorite, Ingredient, Recipe


def home_view(request):
    return render(request, 'recipes/home.html')


@login_required
@role_required(User.ROLE_USER)
def browse_view(request):
    name_query = request.GET.get('name', '').strip()
    ingredient_query = request.GET.get('ingredient', '').strip()
    course_query = request.GET.get('course', '').strip()

    recipes = Recipe.objects.all()

    if name_query:
        recipes = recipes.filter(name__icontains=name_query)
    if ingredient_query:
        recipes = recipes.filter(ingredients__name__icontains=ingredient_query).distinct()
    if course_query:
        recipes = recipes.filter(course=course_query)

    context = {
        'recipes': recipes,
        'name_query': name_query,
        'ingredient_query': ingredient_query,
        'course_query': course_query,
        'course_choices': Recipe.COURSE_CHOICES,
        'result_count': recipes.count(),
    }
    return render(request, 'recipes/browse.html', context)


@login_required
@role_required(User.ROLE_USER)
def details_view(request, pk):
    recipe = get_object_or_404(Recipe.objects.prefetch_related('ingredients'), pk=pk)
    is_favorite = Favorite.objects.filter(user=request.user, recipe=recipe).exists()

    if request.method == 'POST':
        if is_favorite:
            Favorite.objects.filter(user=request.user, recipe=recipe).delete()
            messages.success(request, f'Removed "{recipe.name}" from your favorites.')
        else:
            Favorite.objects.get_or_create(user=request.user, recipe=recipe)
            messages.success(request, f'Added "{recipe.name}" to your favorites.')
        return redirect('recipes:details', pk=recipe.pk)

    description_lines = [line.strip() for line in recipe.description.splitlines() if line.strip()]
    return render(request, 'recipes/details.html', {
        'recipe': recipe,
        'is_favorite': is_favorite,
        'description_lines': description_lines,
    })


@login_required
@role_required(User.ROLE_USER)
def favorites_view(request):
    favorites = (
        Favorite.objects.filter(user=request.user)
        .select_related('recipe')
        .order_by('-id')
    )
    return render(request, 'recipes/favorites.html', {
        'favorites': favorites,
    })


@login_required
@role_required(User.ROLE_USER)
@require_POST
def remove_favorite_view(request, pk):
    favorite = get_object_or_404(Favorite, user=request.user, recipe_id=pk)
    recipe_name = favorite.recipe.name
    favorite.delete()
    messages.success(request, f'Removed "{recipe_name}" from your favorites.')
    return redirect('recipes:favorites')


@login_required
@role_required(User.ROLE_ADMIN)
def admin_list_view(request):
    recipes = Recipe.objects.select_related('created_by').all()
    total_recipes = recipes.count()
    categories_count = recipes.values('course').distinct().count()
    total_ingredients = Ingredient.objects.count()

    return render(request, 'recipes/admin_list.html', {
        'recipes': recipes,
        'total_recipes': total_recipes,
        'categories_count': categories_count,
        'total_ingredients': total_ingredients,
    })


@login_required
@role_required(User.ROLE_ADMIN)
def recipe_create_view(request):
    form = RecipeForm(request.POST or None)
    formset = IngredientFormSet(request.POST or None, prefix='ingredients')

    if request.method == 'POST' and form.is_valid() and formset.is_valid():
        recipe = form.save(commit=False)
        recipe.created_by = request.user
        recipe.save()
        formset.instance = recipe
        formset.save()
        messages.success(request, f'Recipe "{recipe.name}" created successfully.')
        return redirect('recipes:admin_list')

    return render(request, 'recipes/recipe_form.html', {
        'form': form,
        'formset': formset,
        'is_edit': False,
        'all_recipes': Recipe.objects.all(),
    })


@login_required
@role_required(User.ROLE_ADMIN)
def recipe_edit_view(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    form = RecipeForm(request.POST or None, instance=recipe)
    formset = IngredientFormSet(request.POST or None, instance=recipe, prefix='ingredients')

    if request.method == 'POST' and form.is_valid() and formset.is_valid():
        form.save()
        formset.save()
        messages.success(request, f'Recipe "{recipe.name}" updated successfully.')
        return redirect('recipes:admin_list')

    return render(request, 'recipes/recipe_form.html', {
        'form': form,
        'formset': formset,
        'recipe': recipe,
        'is_edit': True,
        'all_recipes': Recipe.objects.all(),
    })


@login_required
@role_required(User.ROLE_ADMIN)
@require_POST
def recipe_delete_view(request, pk):
    recipe = get_object_or_404(Recipe, pk=pk)
    recipe_name = recipe.name
    recipe.delete()
    messages.success(request, f'Recipe "{recipe_name}" deleted successfully.')
    return redirect('recipes:admin_list')


@login_required
@role_required(User.ROLE_ADMIN)
@require_GET
def check_recipe_name(request):
    name = request.GET.get('name', '').strip()
    exclude_id = request.GET.get('exclude_id', '').strip()
    qs = Recipe.objects.filter(name__iexact=name)
    if exclude_id.isdigit():
        qs = qs.exclude(pk=int(exclude_id))
    taken = bool(name) and qs.exists()
    return JsonResponse({'taken': taken})
