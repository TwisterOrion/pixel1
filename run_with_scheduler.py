import os
import django
import schedule
import threading
import time
from django.core.management import call_command

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "pixel.settings")
django.setup()


def update_pc_status():
    print("🔄 Обновление статуса PC...")
    call_command("update_pc_status")


def run_scheduler():
    while True:
        schedule.run_pending()
        time.sleep(1)


# Планировщик каждые 5 минут
schedule.every(5).minutes.do(update_pc_status)

print("🚀 Запуск сервера + планировщика...")
print("📅 Обновление PC каждые 5 минут")

# Запускаем планировщик в фоне
scheduler_thread = threading.Thread(target=run_scheduler, daemon=True)
scheduler_thread.start()

# Запускаем сервер
os.system("python manage.py runserver")
