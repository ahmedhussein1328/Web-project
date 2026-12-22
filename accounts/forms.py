import re
from django import forms
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.core.exceptions import ValidationError
from .models import User


class SignUpForm(UserCreationForm):
    ROLE_CHOICES = [
        ('', 'Select account type'),
        (User.ROLE_USER, 'User'),
        (User.ROLE_ADMIN, 'Administrator'),
    ]

    username = forms.CharField(
        min_length=3,
        max_length=20,
        widget=forms.TextInput(attrs={
            'id': 'username',
            'placeholder': 'Choose a username',
            'minlength': '3',
            'maxlength': '20',
            'pattern': '[A-Za-z0-9_]+',
            'title': '3 to 20 characters using only letters, numbers, and underscores.',
            'required': True,
        }),
    )
    email = forms.EmailField(
        required=True,
        widget=forms.EmailInput(attrs={
            'id': 'email',
            'placeholder': 'name@example.com',
            'required': True,
        }),
    )
    password1 = forms.CharField(
        label='Password',
        min_length=8,
        widget=forms.PasswordInput(attrs={
            'id': 'password',
            'placeholder': 'Create a password',
            'minlength': '8',
            'pattern': '(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9]).{8,}',
            'title': 'At least 8 characters with uppercase, lowercase, and a number.',
            'required': True,
        }),
    )
    password2 = forms.CharField(
        label='Confirm Password',
        min_length=8,
        widget=forms.PasswordInput(attrs={
            'id': 'confirm-password',
            'placeholder': 'Re-enter your password',
            'minlength': '8',
            'required': True,
        }),
    )
    role = forms.ChoiceField(
        choices=ROLE_CHOICES,
        required=True,
        widget=forms.Select(attrs={
            'id': 'role',
            'required': True,
        }),
    )
    terms = forms.BooleanField(
        required=True,
        error_messages={'required': 'You must agree to the terms and conditions.'},
        widget=forms.CheckboxInput(attrs={
            'id': 'terms',
            'required': True,
        }),
    )

    class Meta:
        model = User
        fields = ('username', 'email', 'role')

    def clean_username(self):
        username = self.cleaned_data.get('username', '').strip()
        if not (3 <= len(username) <= 20):
            raise ValidationError('Username must be between 3 and 20 characters.')
        if not re.fullmatch(r'[A-Za-z0-9_]+', username):
            raise ValidationError('Username may contain only letters, numbers, and underscores.')
        if User.objects.filter(username__iexact=username).exists():
            raise ValidationError('This username is already taken.')
        return username

    def clean_email(self):
        email = self.cleaned_data.get('email', '').strip().lower()
        if not email:
            raise ValidationError('Email is required.')
        if User.objects.filter(email__iexact=email).exists():
            raise ValidationError('This email is already registered.')
        return email

    def clean_password1(self):
        password = self.cleaned_data.get('password1', '')
        if len(password) < 8:
            raise ValidationError('Password must be at least 8 characters.')
        if not re.search(r'[A-Z]', password):
            raise ValidationError('Password must contain at least one uppercase letter.')
        if not re.search(r'[a-z]', password):
            raise ValidationError('Password must contain at least one lowercase letter.')
        if not re.search(r'[0-9]', password):
            raise ValidationError('Password must contain at least one digit.')
        return password

    def clean_role(self):
        role = self.cleaned_data.get('role')
        if role not in (User.ROLE_USER, User.ROLE_ADMIN):
            raise ValidationError('Please select a valid account type.')
        return role

    def save(self, commit=True):
        user = super().save(commit=False)
        user.email = self.cleaned_data['email']
        user.role = self.cleaned_data['role']
        user.is_staff = False
        user.is_superuser = False
        if commit:
            user.save()
        return user


class LoginForm(AuthenticationForm):
    username = forms.CharField(
        widget=forms.TextInput(attrs={
            'id': 'username',
            'placeholder': 'Enter your username',
            'required': True,
            'autofocus': True,
        }),
    )
    password = forms.CharField(
        widget=forms.PasswordInput(attrs={
            'id': 'password',
            'placeholder': 'Enter your password',
            'required': True,
        }),
    )

    error_messages = {
        'invalid_login': 'Invalid username or password.',
        'inactive': 'This account is inactive.',
    }

    def clean_username(self):
        return self.cleaned_data.get('username', '').strip()
