from django import forms
from django.contrib.auth.forms import AuthenticationForm, PasswordChangeForm, UserChangeForm, UserCreationForm

from users.models import User


class UserLoginForm(AuthenticationForm):
    username = forms.CharField()
    password = forms.CharField()
    remember = forms.BooleanField(required=False)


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


class UserRegistrationForm(UserCreationForm):

    class Meta:
        model = User
        fields = (
            "first_name",
            "username",
            "email",
            "number",
            "password1",
            "password2",
        )

    first_name = forms.CharField()
    username = forms.CharField()
    email = forms.CharField()
    number = forms.CharField()
    password1 = forms.CharField()
    password2 = forms.CharField()


class ProfileForm(UserChangeForm):
    class Meta:
        model = User
        fields = (
            "first_name",
            "last_name",
            "username",
            "email",
            "number",
        )

    first_name = forms.CharField()
    last_name = forms.CharField()
    username = forms.CharField()
    email = forms.CharField()
    number = forms.CharField()


class PasswordForm(PasswordChangeForm):

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Просто добавь CSS классы для стилизации
        self.fields["old_password"].widget.attrs.update(
            {"class": "form-input", "placeholder": "Введите текущий пароль"}
        )
        self.fields["new_password1"].widget.attrs.update(
            {"class": "form-input", "placeholder": "Минимум 8 символов"}
        )
        self.fields["new_password2"].widget.attrs.update(
            {"class": "form-input", "placeholder": "Повторите пароль"}
        )


class ImageForm(forms.ModelForm):
    class Meta:
        model = User
        fields = [
            'image'
        ]

    image = forms.ImageField()
