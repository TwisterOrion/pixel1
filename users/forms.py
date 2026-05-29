from django import forms
from django.contrib.auth.forms import AuthenticationForm

from users.models import User


class UserLoginForm(AuthenticationForm):
    username = forms.CharField()
    password = forms.CharField()
    remember = forms.BooleanField()


    # username = forms.CharField(
    #     widget=forms.TextInput(attrs={"autofocus": True, 
    #                                   "class": "form-input",
    #                                   "placeholder": "Ваш логин"}),
    #     label="Логин"
    # )
    # password = forms.CharField(
    #     widget=forms.PasswordInput(attrs={"autocomplete": "current-password",
    #                                   "class": "form-input",
    #                                   "placeholder": "Введите пароль"}),
    #     label="Пароль",
    # )

    # remember = forms.BooleanField(
    #     required=False,
    #     label="Запомнить меня",
    # )
    class Meta:
        model = User
        field = ['username', 'password', 'remember']
