from django.contrib import messages
from django.contrib.auth import login, logout
from django.http import JsonResponse
from django.shortcuts import redirect, render
from django.views.decorators.http import require_GET, require_POST

from .forms import LoginForm, SignUpForm
from .models import User


def _redirect_by_role(user):
    if user.is_admin_role:
        return redirect('recipes:admin_list')
    return redirect('recipes:browse')


def signup_view(request):
    if request.user.is_authenticated:
        return _redirect_by_role(request.user)

    form = SignUpForm(request.POST or None)
    if request.method == 'POST' and form.is_valid():
        form.save()
        messages.success(request, 'Account created successfully! You can log in now.')
        return redirect('accounts:login')

    return render(request, 'accounts/signup.html', {'form': form})


def login_view(request):
    if request.user.is_authenticated:
        return _redirect_by_role(request.user)

    form = LoginForm(request, data=request.POST or None)
    if request.method == 'POST' and form.is_valid():
        user = form.get_user()
        login(request, user)
        return _redirect_by_role(user)

    return render(request, 'accounts/login.html', {'form': form})


@require_POST
def logout_view(request):
    logout(request)
    return redirect('accounts:login')


@require_GET
def check_username(request):
    username = request.GET.get('username', '').strip()
    taken = bool(username) and User.objects.filter(username__iexact=username).exists()
    return JsonResponse({'taken': taken})


@require_GET
def check_email(request):
    email = request.GET.get('email', '').strip()
    taken = bool(email) and User.objects.filter(email__iexact=email).exists()
    return JsonResponse({'taken': taken})
