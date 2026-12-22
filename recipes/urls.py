from django.urls import path
from . import views

app_name = 'recipes'

urlpatterns = [
    path('', views.home_view, name='home'),
    path('recipes/', views.browse_view, name='browse'),
    path('recipes/<int:pk>/', views.details_view, name='details'),
    path('favorites/', views.favorites_view, name='favorites'),
    path('favorites/<int:pk>/remove/', views.remove_favorite_view, name='remove_favorite'),
    path('manage/recipes/', views.admin_list_view, name='admin_list'),
    path('manage/recipes/new/', views.recipe_create_view, name='recipe_create'),
    path('manage/recipes/<int:pk>/edit/', views.recipe_edit_view, name='recipe_edit'),
    path('manage/recipes/<int:pk>/delete/', views.recipe_delete_view, name='recipe_delete'),
    path('manage/recipes/check-name/', views.check_recipe_name, name='check_recipe_name'),
]
