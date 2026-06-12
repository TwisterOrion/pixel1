from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.http import JsonResponse
from django.utils import timezone
from datetime import datetime, timedelta

from .forms import CreateBookingForm
from .models import Zones, PC, Booking, PromoCode
import json


@login_required
def create_booking(request):

    # JS
    zones_data = []
    for zone in Zones.objects.filter(parent=None):
        zone_info = {
            "id": zone.id,
            "name": zone.name,
            "price": float(zone.price_per_hour),
            "subzones": [],
        }

        for subzone in zone.subzones.all():
            zone_info["subzones"].append(
                {
                    "id": subzone.id,
                    "name": subzone.name,
                    "pcs": [
                        {
                            "id": pc.id,
                            "number": pc.number,
                            "zone_name": subzone.name,
                            "is_available": pc.is_available,
                        }
                        for pc in subzone.pcs.all()
                    ],
                }
            )

        if not zone.subzones.exists():
            zone_info["pcs"] = [
                {
                    "id": pc.id,
                    "number": pc.number,
                    "zone_name": zone.name,
                    "is_available": pc.is_available,
                }
                for pc in zone.pcs.all()
            ]

        zones_data.append(zone_info)

    # Processing
    if request.method == "POST":
        form = CreateBookingForm(request.POST)

        if form.is_valid():
            pc = form.cleaned_data["pc"]
            duration = int(form.cleaned_data["duration"])
            date = form.cleaned_data["date"]
            start_time_str = form.cleaned_data["start_time"]
            comment = form.cleaned_data.get("comment", "")
            promo_code_input = (
                form.cleaned_data.get("promo_code_input", "").strip().upper()
            )

            price_per_hour = pc.zone.price_per_hour
            base_price = price_per_hour * duration

            discount_amount = 0
            promo_instance = None

            if promo_code_input:
                try:
                    promo_instance = PromoCode.objects.get(code=promo_code_input)

                    if promo_instance.discount_type == PromoCode.DiscountType.PERCENT:
                        discount_amount = base_price * (promo_instance.discount_value / 100)
                    else:
                        discount_amount = promo_instance.discount_value

                except PromoCode.DoesNotExist:
                    pass

            total_price = base_price - discount_amount

            start_time = datetime.strptime(start_time_str, '%H:%M').time()
            start_datetime = timezone.make_aware(datetime.combine(date, start_time))
            end_datetime = start_datetime + timedelta(hours=duration)

            booking = Booking.objects.create(
                user=request.user,
                pc=pc,
                start_time=start_datetime,
                end_time=end_datetime,
                duration_hours=duration,
                total_price=total_price,
                promo_code=promo_instance,  # Связь с промокодом
                comment=comment,
                status=Booking.Status.PENDING
            )

            pc.is_available = False
            pc.save()

            messages.success(
                request,
                f'✅ Бронь #{booking.id} создана! '
                f'Место: {booking.pc}, '
                f'Итого: {booking.total_price} ₽'
            )

            return redirect('booking:booking_success', pk=booking.pk)
        else:
            # Показываем ошибки валидации
            for field, errors in form.errors.items():
                for error in errors:
                    messages.error(request, f'{field}: {error}')

    else:
        form = CreateBookingForm()

    context = {'title': 'Бронирование',
               'zones_json': json.dumps(zones_data),
               'form': form
               }

    return render(request, 'booking/booking.html', context)


@login_required
def booking_success(request, pk):
    """Страница успешного бронирования"""
    try:
        booking = Booking.objects.get(pk=pk, user=request.user)
    except Booking.DoesNotExist:
        messages.error(request, "Бронь не найдена")
        return redirect("booking:create")

    context = {
        "booking": booking,
        "title": "Бронь подтверждена",
    }
    return render(request, "booking/booking_success.html", context)


# === API ENDPOINTS ===
def get_booked_pcs(request):
    """Возвращает ID занятых PC на выбранное время"""
    zone_id = request.GET.get("zone_id")
    subzone_id = request.GET.get("subzone_id")
    date_str = request.GET.get("date")
    start_time_str = request.GET.get("start_time")
    duration = request.GET.get("duration")

    if not all([zone_id, date_str, start_time_str, duration]):
        return JsonResponse([], safe=False)

    try:
        date = datetime.strptime(date_str, "%Y-%m-%d").date()
        start_time = datetime.strptime(start_time_str, "%H:%M").time()
        start_datetime = timezone.make_aware(datetime.combine(date, start_time))
        end_datetime = start_datetime + timedelta(hours=int(duration))

        if subzone_id:
            pcs = PC.objects.filter(zone_id=subzone_id)
        else:
            pcs = PC.objects.filter(zone__parent_id=zone_id)

        pc_ids = pcs.values_list("id", flat=True)

        booked = Booking.objects.filter(
            pc_id__in=pc_ids,
            status__in=[Booking.Status.PENDING, Booking.Status.CONFIRMED],
            start_time__lt=end_datetime,
            end_time__gt=start_datetime,
        ).values_list("pc_id", flat=True)

        return JsonResponse(list(booked), safe=False)

    except Exception as e:
        print(f"Ошибка в get_booked_pcs: {e}")
        return JsonResponse([], safe=False)


def check_promo(request):
    """Проверка промокода"""
    code = request.GET.get("code", "").strip().upper()

    if not code:
        return JsonResponse({"valid": False, "error": "Введите промокод"})

    try:
        promo = PromoCode.objects.get(code=code)

        if not promo.is_active:
            return JsonResponse({"valid": False, "error": "Промокод неактивен"})

        if promo.valid_until and promo.valid_until < timezone.now():
            return JsonResponse({"valid": False, "error": "Срок действия истёк"})

        if promo.max_uses > 0 and promo.used_count >= promo.max_uses:
            return JsonResponse({"valid": False, "error": "Лимит исчерпан"})

        if promo.discount_type == PromoCode.DiscountType.PERCENT:
            label = f"Скидка {promo.discount_value}%"
        else:
            label = f"Скидка {promo.discount_value} ₽"

        return JsonResponse(
            {
                "valid": True,
                "discount_type": promo.discount_type,
                "discount_value": float(promo.discount_value),
                "label": label,
            }
        )

    except PromoCode.DoesNotExist:
        return JsonResponse({"valid": False, "error": "Промокод не найден"})
