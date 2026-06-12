from django.contrib import auth
from django.http import HttpResponseRedirect
from django.shortcuts import render, redirect
from django.urls import reverse
from django.contrib.auth import update_session_auth_hash
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from booking.models import Booking, PromoCode
from users.forms import PasswordForm, ProfileForm, UserLoginForm, UserRegistrationForm


def login(request):
    if request.method == 'POST':
        form = UserLoginForm(data=request.POST)
        if form.is_valid():
            username = request.POST['username']
            password = request.POST['password']
            user = auth.authenticate(username=username, password=password)
            if user:
                auth.login(request, user)
                messages.success(request, f"{username}, Вы вошли в аккаунт")
                remember = form.cleaned_data.get("remember", False)
                
                if remember:
                    request.session.set_expiry(1209600)
                else:
                    request.session.set_expiry(0)
                
                if request.POST.get('next', None):
                    return HttpResponseRedirect(request.POST.get('next'))

                return HttpResponseRedirect(reverse('main:index'))
    else:
        form = UserLoginForm()

    context = {
        'title': 'Авторизация',
        'form': form
    }

    return render(request, 'users/login.html', context)


def registration(request):
    if request.method == "POST":
        form = UserRegistrationForm(data=request.POST)
        if form.is_valid():
            form.save()
            user = form.instance
            auth.login(request, user)
            messages.success(request, f"{user.username}, Вы успешно зарегистрировались")
            
            if request.POST.get('next', None):
                return HttpResponseRedirect(request.POST.get('next'))

            return HttpResponseRedirect(reverse("main:index"))
    else:
        form = UserRegistrationForm()

    context = {
        'title': 'Регистрация',
        'form': form,
    }

    return render(request, 'users/registration.html', context)

@login_required
def profile(request):
    if request.method == "POST":
        form = ProfileForm(data=request.POST, instance=request.user, files=request.FILES)
        if form.is_valid():
            form.save()
            messages.success(request, f"Профиль успешно обновлен")
            return HttpResponseRedirect(reverse("users:profile"))
    else:
        form = ProfileForm(instance=request.user)

    context = {
        "title": "Профиль",
        "form": form,
        "booking": Booking.objects.filter(user=request.user),
    }

    return render(request, "users/profile.html", context)


@login_required
def update_avatar(request):
    if request.method == "POST" and request.FILES.get("image"):
        request.user.image = request.FILES["image"]
        request.user.save(update_fields=["image"])
        messages.success(request, f"Аватар профиля успешно обновлен")
    return HttpResponseRedirect(reverse("users:profile"))


@login_required
def change_password(request):
    if request.method == "POST":
        form = PasswordForm(user=request.user, data=request.POST)
        if form.is_valid():
            user = form.save()
            messages.success(request, f"Пароль успешно обновлен")
            update_session_auth_hash(request, user)
            return HttpResponseRedirect(reverse("users:profile"))

    return HttpResponseRedirect(reverse("users:profile"))


@login_required
def logout(request):
    messages.success(request, f"Вы вышли из аккаунта")
    auth.logout(request)
    return redirect(reverse('main:index'))
