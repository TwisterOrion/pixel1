from django.contrib import admin
from django.core.exceptions import ValidationError
from booking.models import PC, Booking, PromoCode, Zones


@admin.register(Zones)
class ZoneAdmin(admin.ModelAdmin):
    list_display = ("name", "parent_name", "price_per_hour", "is_parent")
    list_filter = ("parent",)
    search_fields = ("name",)
    ordering = ("parent", "name")

    def parent_name(self, obj):
        """Показывает родителя или прочерк"""
        return obj.parent.name if obj.parent else "—"

    parent_name.short_description = "Родитель"

    def is_parent(self, obj):
        """Иконка: корневая или подзона"""
        return "🌳 Корневая" if not obj.parent else "🌿 Подзона"

    is_parent.short_description = "Тип"

    def clean(self, request, obj, form, change):
        """Защита от циклов и самореференции"""
        super().clean(request, obj, form, change)
        parent = form.cleaned_data.get("parent")

        # 1. Нельзя сделать зону родителем самой себя
        if parent and obj.pk and parent.pk == obj.pk:
            raise ValidationError("Зона не может быть родителем самой себя.")

        # 2. Проверка на циклическую ссылку (A → B → A)
        if parent:
            current = parent
            while current:
                if current.pk == obj.pk:
                    raise ValidationError(
                        "Обнаружена циклическая ссылка! Нельзя создать замкнутый круг зон."
                    )
                current = current.parent

admin.site.register(PC)

admin.site.register(Booking)

admin.site.register(PromoCode)

