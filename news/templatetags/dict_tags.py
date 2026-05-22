from django import template
from datetime import datetime

register = template.Library()


@register.filter(name="month_genitive")
def month_genitive(date_obj):
    """
    Возвращает название месяца в родительном падеже.
    Пример: 19 мая 2026
    """
    if not date_obj:
        return ""

    months_genitive = {
        1: "января",
        2: "февраля",
        3: "марта",
        4: "апреля",
        5: "мая",
        6: "июня",
        7: "июля",
        8: "августа",
        9: "сентября",
        10: "октября",
        11: "ноября",
        12: "декабря",
    }

    month = (
        date_obj.month
        if hasattr(date_obj, "month")
        else date_obj.strftime("%m").lstrip("0")
    )
    return months_genitive.get(int(month), "")
