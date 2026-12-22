from django.test import TestCase
from django.urls import reverse

from accounts.models import User
from .models import Favorite, Ingredient, Recipe


class RecipesTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='regular_user',
            email='user@example.com',
            password='Password123',
            role='user',
        )
        self.other_user = User.objects.create_user(
            username='other_user',
            email='other@example.com',
            password='Password123',
            role='user',
        )
        self.admin = User.objects.create_user(
            username='admin_user',
            email='admin@example.com',
            password='Password123',
            role='admin',
        )
        self.recipe = Recipe.objects.create(
            name='Creamy Garlic Pasta',
            course=Recipe.COURSE_MAIN,
            cuisine='Italian',
            description='Boil the pasta in salted water and toss with creamy garlic butter sauce.',
            prep_time=10,
            cook_time=20,
            servings=2,
            difficulty='Medium',
            created_by=self.admin,
        )
        Ingredient.objects.create(recipe=self.recipe, name='Pasta', quantity='200g')
        Ingredient.objects.create(recipe=self.recipe, name='Garlic', quantity='2 cloves')

    def test_guest_redirected_from_protected_pages(self):
        for url_name in ['recipes:browse', 'recipes:favorites', 'recipes:admin_list', 'recipes:recipe_create']:
            resp = self.client.get(reverse(url_name))
            self.assertEqual(resp.status_code, 302)
            self.assertIn(reverse('accounts:login'), resp.url)

    def test_role_access_control(self):
        self.client.force_login(self.user)
        self.assertEqual(self.client.get(reverse('recipes:admin_list')).status_code, 403)
        self.assertEqual(self.client.get(reverse('recipes:recipe_create')).status_code, 403)
        self.assertEqual(self.client.get(reverse('recipes:recipe_edit', args=[self.recipe.pk])).status_code, 403)
        self.assertEqual(self.client.post(reverse('recipes:recipe_delete', args=[self.recipe.pk])).status_code, 403)

        self.client.force_login(self.admin)
        self.assertEqual(self.client.get(reverse('recipes:browse')).status_code, 403)
        self.assertEqual(self.client.get(reverse('recipes:favorites')).status_code, 403)
        self.assertEqual(self.client.get(reverse('recipes:details', args=[self.recipe.pk])).status_code, 403)

    def test_browse_combined_filters_and_empty_state(self):
        salad = Recipe.objects.create(
            name='Fresh Salad',
            course=Recipe.COURSE_APPETIZER,
            description='Chop fresh tomatoes, cucumber, and lettuce and dress with lemon juice.',
            created_by=self.admin,
        )
        Ingredient.objects.create(recipe=salad, name='Tomato', quantity='2')
        Ingredient.objects.create(recipe=salad, name='Garlic', quantity='1 clove')

        self.client.force_login(self.user)
        resp = self.client.get(reverse('recipes:browse'), {
            'name': 'pasta',
            'ingredient': 'garlic',
            'course': 'Main Course',
        })
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'Creamy Garlic Pasta')
        self.assertNotContains(resp, 'Fresh Salad')
        self.assertContains(resp, 'Showing 1 recipe')

        empty_resp = self.client.get(reverse('recipes:browse'), {'name': 'nonexistent'})
        self.assertContains(empty_resp, 'No recipes found')

    def test_favorites_add_remove_and_user_isolation(self):
        self.client.force_login(self.user)
        details_url = reverse('recipes:details', args=[self.recipe.pk])

        resp = self.client.get(details_url)
        self.assertContains(resp, 'Add to Favorites')

        self.client.post(details_url)
        self.assertTrue(Favorite.objects.filter(user=self.user, recipe=self.recipe).exists())

        resp = self.client.get(details_url)
        self.assertContains(resp, 'Remove from Favorites')

        # Other user cannot remove self.user's favorite
        self.client.force_login(self.other_user)
        remove_resp = self.client.post(reverse('recipes:remove_favorite', args=[self.recipe.pk]))
        self.assertEqual(remove_resp.status_code, 404)
        self.assertTrue(Favorite.objects.filter(user=self.user, recipe=self.recipe).exists())

        # Owner can remove from favorites page
        self.client.force_login(self.user)
        self.client.post(reverse('recipes:remove_favorite', args=[self.recipe.pk]))
        self.assertFalse(Favorite.objects.filter(user=self.user, recipe=self.recipe).exists())

    def test_admin_create_edit_delete_recipe_and_validations(self):
        self.client.force_login(self.admin)

        # Duplicate recipe name rejected
        dup_resp = self.client.post(reverse('recipes:recipe_create'), {
            'name': 'creamy garlic pasta',
            'course': 'Main Course',
            'cuisine': 'Italian',
            'description': 'A long enough description for testing duplicate recipe names.',
            'image_url': '',
            'prep_time': '10',
            'cook_time': '15',
            'servings': '2',
            'difficulty': 'Easy',
            'ingredients-TOTAL_FORMS': '1',
            'ingredients-INITIAL_FORMS': '0',
            'ingredients-MIN_NUM_FORMS': '1',
            'ingredients-MAX_NUM_FORMS': '1000',
            'ingredients-0-name': 'Pasta',
            'ingredients-0-quantity': '100g',
        })
        self.assertEqual(dup_resp.status_code, 200)
        self.assertIn('name', dup_resp.context['form'].errors)

        # Duplicate ingredient names rejected
        dup_ing_resp = self.client.post(reverse('recipes:recipe_create'), {
            'name': 'Egyptian Koshari',
            'course': 'Main Course',
            'cuisine': 'Egyptian',
            'description': 'Boil rice and lentils separately and layer with spicy tomato sauce.',
            'image_url': '',
            'prep_time': '20',
            'cook_time': '40',
            'servings': '4',
            'difficulty': 'Medium',
            'ingredients-TOTAL_FORMS': '2',
            'ingredients-INITIAL_FORMS': '0',
            'ingredients-MIN_NUM_FORMS': '1',
            'ingredients-MAX_NUM_FORMS': '1000',
            'ingredients-0-name': 'Rice',
            'ingredients-0-quantity': '2 cups',
            'ingredients-1-name': 'rice',
            'ingredients-1-quantity': '1 cup',
        })
        self.assertEqual(dup_ing_resp.status_code, 200)
        self.assertTrue(dup_ing_resp.context['formset'].non_form_errors())

        # Valid creation
        create_resp = self.client.post(reverse('recipes:recipe_create'), {
            'name': 'Egyptian Koshari',
            'course': 'Main Course',
            'cuisine': 'Egyptian',
            'description': 'Boil rice and lentils separately and layer with spicy tomato sauce.',
            'image_url': '',
            'prep_time': '20',
            'cook_time': '40',
            'servings': '4',
            'difficulty': 'Medium',
            'ingredients-TOTAL_FORMS': '2',
            'ingredients-INITIAL_FORMS': '0',
            'ingredients-MIN_NUM_FORMS': '1',
            'ingredients-MAX_NUM_FORMS': '1000',
            'ingredients-0-name': 'Rice',
            'ingredients-0-quantity': '2 cups',
            'ingredients-1-name': 'Lentils',
            'ingredients-1-quantity': '1 cup',
        })
        self.assertRedirects(create_resp, reverse('recipes:admin_list'))
        koshari = Recipe.objects.get(name='Egyptian Koshari')
        self.assertEqual(koshari.ingredients.count(), 2)

        # Delete via GET rejected, POST succeeds and cascades
        Favorite.objects.create(user=self.user, recipe=koshari)
        self.assertEqual(self.client.get(reverse('recipes:recipe_delete', args=[koshari.pk])).status_code, 405)
        del_resp = self.client.post(reverse('recipes:recipe_delete', args=[koshari.pk]))
        self.assertRedirects(del_resp, reverse('recipes:admin_list'))
        self.assertFalse(Recipe.objects.filter(pk=koshari.pk).exists())
        self.assertFalse(Favorite.objects.filter(recipe_id=koshari.pk).exists())

    def test_check_recipe_name_endpoint(self):
        self.client.force_login(self.admin)
        taken = self.client.get(reverse('recipes:check_recipe_name'), {'name': 'creamy garlic pasta'})
        self.assertJSONEqual(taken.content, {'taken': True})
        excluded = self.client.get(reverse('recipes:check_recipe_name'), {
            'name': 'creamy garlic pasta',
            'exclude_id': str(self.recipe.pk),
        })
        self.assertJSONEqual(excluded.content, {'taken': False})
