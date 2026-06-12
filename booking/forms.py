from django import forms
from .models import Booking, PromoCode, Zones, PC
from django.utils import timezone
from datetime import datetime, timedelta


def generate_time_choices():
    choices = []
    start_hour = 10  
    end_hour = 23  

    for hour in range(start_hour, end_hour + 1):
        for minute in [0, 30]:
            if hour == end_hour and minute == 30:
                break  
            time_str = f"{hour:02d}:{minute:02d}"
            choices.append((time_str, time_str))

    return choices


class CreateBookingForm(forms.Form):

    zone = forms.ModelChoiceField(
        queryset=Zones.objects.filter(parent=None),
        empty_label="Выберите зону",
        label="Игровая зона",
        widget=forms.Select(attrs={'class': 'form-select'})
    )

    subzone = forms.ModelChoiceField(
        queryset=Zones.objects.none(),  
        empty_label="Выберите подзону",
        label="Подзона",
        required=False,
        widget=forms.Select(attrs={"class": "form-select", "disabled": "disabled"}),
    )

    duration = forms.ChoiceField(
        choices=[
            (1, "1 час"),
            (2, "2 часа"),
            (3, "3 часа"),
            (4, "4 часа"),
            (5, "5 часов"),
        ],
        label="Длительность",
        widget=forms.Select(attrs={"class": "form-select"}),
    )

    date = forms.DateField(
        label="Дата",
        widget=forms.DateInput(attrs={"type": "date", "class": "form-input"}),
        input_formats=["%Y-%m-%d"],
    )

    start_time = forms.ChoiceField(
        choices=generate_time_choices(),
        label="Время начала",
        widget=forms.Select(attrs={"class": "form-select"}),
    )

    comment = forms.CharField(
        required=False,
        label="Комментарий",
        widget=forms.Textarea(
            attrs={
                "class": "form-input",
                "rows": 3,
                "placeholder": "Особые пожелания...",
            }
        ),
    )

    promo_code_input = forms.CharField(
        required=False,
        label="Промокод",
        widget=forms.TextInput(
            attrs={"class": "form-input", "placeholder": "Введите промокод"}
        ),
    )

    pc = forms.IntegerField(
        widget=forms.HiddenInput(),
        required=False
    )

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

        self.fields['date'].widget.attrs['min'] = timezone.now().date().isoformat()

        self.fields["subzone"].queryset = Zones.objects.filter(parent__isnull=False)

    def clean_subzone(self):
        subzone = self.cleaned_data.get('subzone')
        if subzone in (None, ''):
            return None
        return subzone

    def clean_date(self):
        """Проверка: нельзя забронировать в прошлом"""

        date = self.cleaned_data.get("date")
        if date and date < timezone.now().date():
            raise forms.ValidationError("Нельзя забронировать дату в прошлом")
        return date

    def clean_start_time(self):
        """Проверка времени"""
        start_time_str = self.cleaned_data.get("start_time")
        date = self.cleaned_data.get("date")

        if date and start_time_str:
            start_time = datetime.strptime(start_time_str, "%H:%M").time()
            booking_datetime = timezone.make_aware(datetime.combine(date, start_time))

            if booking_datetime < timezone.now() + timedelta(minutes=30):
                raise forms.ValidationError(
                    "Бронирование доступно не менее чем за 30 минут до начала"
                )

        return start_time_str

    def clean_promo_code_input(self):
        """Проверка промокода"""
        code = self.cleaned_data.get("promo_code_input", "").strip().upper()

        if code:
            try:
                promo = PromoCode.objects.get(code=code)

                if not promo.is_active:
                    raise forms.ValidationError("Этот промокод неактивен")

                if promo.valid_until and promo.valid_until < timezone.now():
                    raise forms.ValidationError("Срок действия промокода истёк")

                if promo.max_uses > 0 and promo.used_count >= promo.max_uses:
                    raise forms.ValidationError("Промокод больше недействителен")

            except PromoCode.DoesNotExist:
                raise forms.ValidationError("Промокод не найден")

        return code

    def clean_pc(self):
        """Проверка, что PC существует и доступен"""
        pc_id = self.cleaned_data.get("pc")

        if not pc_id:
            raise forms.ValidationError("Пожалуйста, выберите место на карте")

        try:
            pc = PC.objects.get(id=pc_id)
            if not pc.is_available:
                raise forms.ValidationError("Выбранное место недоступно (на ремонте)")
            return pc
        except PC.DoesNotExist:
            raise forms.ValidationError("Выбранное место не найдено")

    def clean(self):
        """Общая валидация"""
        cleaned_data = super().clean()

        pc = cleaned_data.get('pc')
        date = cleaned_data.get('date')
        start_time_str = cleaned_data.get('start_time')
        duration = cleaned_data.get('duration')

        if pc and date and start_time_str and duration:
            start_time = datetime.strptime(start_time_str, '%H:%M').time()
            start_datetime = timezone.make_aware(datetime.combine(date, start_time))
            end_datetime = start_datetime + timedelta(hours=int(duration))

            overlapping = Booking.objects.filter(
                pc=pc,
                status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
                start_time__lt=end_datetime,
                end_time__gt=start_datetime
            )

            if overlapping.exists():
                raise forms.ValidationError(
                    "Это место уже забронировано на выбранное время"
                )

        return cleaned_data
